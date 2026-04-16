import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { io } from '../index';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { emitToUser } from '../lib/socket-helper';

const router = Router();

// GET /api/dashboard — All dashboard data in a single call
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const now = new Date();
    const currentYear = now.getFullYear();

    // Banco de Horas
    let bankHours = await prisma.bankHours.findUnique({ where: { userId: req.userId } });
    if (!bankHours) {
      bankHours = await prisma.bankHours.create({
        data: { userId: req.userId!, balance: 0, maxDays: 3 },
      });
    }

    // Abonated Days
    let abonated = await prisma.abonatedDays.findUnique({
      where: { userId_year: { userId: req.userId, year: currentYear } },
    });
    if (!abonated) {
      abonated = await prisma.abonatedDays.create({
        data: { userId: req.userId!, year: currentYear, count: 0, maxPerYear: 6 },
      });
    }

    // Next Holiday (look ahead up to 365 days)
    const nextHoliday = await prisma.holiday.findFirst({
      where: {
        userId: req.userId,
        date: { gte: new Date() },
      },
      orderBy: { date: 'asc' },
    });

    let daysUntilHoliday: number | null = null;
    if (nextHoliday) {
      const diff = nextHoliday.date.getTime() - now.getTime();
      daysUntilHoliday = Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    res.json({
      bankHours: {
        balance: bankHours.balance,
        maxDays: bankHours.maxDays,
      },
      abonatedDays: {
        count: abonated.count,
        maxPerYear: abonated.maxPerYear,
        year: abonated.year,
      },
      nextHoliday: nextHoliday
        ? {
          name: nextHoliday.name,
          date: nextHoliday.date,
          daysUntil: daysUntilHoliday,
          scope: nextHoliday.scope,
        }
        : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/dashboard/bank-hours — Manual adjustment
router.put('/bank-hours', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { balance, maxDays } = req.body;

    const updateData: any = {};
    if (balance !== undefined) updateData.balance = parseFloat(balance);
    if (maxDays !== undefined) updateData.maxDays = parseInt(maxDays);

    const bankHours = await prisma.bankHours.upsert({
      where: { userId: req.userId! },
      update: updateData,
      create: { userId: req.userId!, balance: 0, maxDays: 3, ...updateData },
    });

    emitToUser(io, req.userId!, 'dashboard:updated');

    res.json({
      balance: bankHours.balance,
      maxDays: bankHours.maxDays,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
