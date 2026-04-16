import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { io } from '../index';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { emitToUser } from '../lib/socket-helper';

const router = Router();

// Helper: calculate total hours from time strings
function calcTotalHours(
  entry1?: string,
  exit1?: string,
  entry2?: string,
  exit2?: string
): number {
  const toMinutes = (t?: string) => {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const morning = toMinutes(exit1) - toMinutes(entry1);
  const afternoon = toMinutes(exit2) - toMinutes(entry2);
  return Math.max(0, (morning + afternoon) / 60);
}

// GET /api/workdays?month=4&year=2025
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { month, year } = req.query;
    const y = parseInt(year as string) || new Date().getFullYear();
    const m = parseInt(month as string) || new Date().getMonth() + 1;

    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const workdays = await prisma.workDay.findMany({
      where: {
        userId: req.userId,
        date: { gte: start, lte: end },
      },
      orderBy: { date: 'asc' },
    });

    res.json(workdays);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/workdays
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { date, dayType, entry1, exit1, entry2, exit2, notes } = req.body;

    const parsedDate = new Date(date);
    parsedDate.setUTCHours(12, 0, 0, 0); // Normalize to noon UTC

    const totalHours = calcTotalHours(entry1, exit1, entry2, exit2);

    const workday = await prisma.workDay.create({
      data: {
        userId: req.userId!,
        date: parsedDate,
        dayType: dayType as string || 'NORMAL',
        entry1,
        exit1,
        entry2,
        exit2,
        totalHours,
        notes,
      },
    });

    // Update abonated days count if needed
    if (dayType === 'ABONADA') {
      const year = parsedDate.getFullYear();
      await prisma.abonatedDays.upsert({
        where: { userId_year: { userId: req.userId!, year } },
        update: { count: { increment: 1 } },
        create: { userId: req.userId!, year, count: 1, maxPerYear: 6 },
      });
    }

    // Update bank hours if needed
    if (dayType === 'BANCO_HORAS') {
      await prisma.bankHours.upsert({
        where: { userId: req.userId! },
        update: { balance: { increment: 1 } },
        create: { userId: req.userId!, balance: 1, maxDays: 3 },
      });
    }

    emitToUser(io, req.userId!, 'workday:created', workday);
    emitToUser(io, req.userId!, 'dashboard:updated');

    res.status(201).json(workday);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'A workday already exists for this date' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// PUT /api/workdays/:id
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { dayType, entry1, exit1, entry2, exit2, notes } = req.body;

    // Get old workday to check if dayType changed
    const oldWorkday = await prisma.workDay.findUnique({ where: { id } });

    // Verify ownership
    if (!oldWorkday || oldWorkday.userId !== req.userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const totalHours = calcTotalHours(entry1, exit1, entry2, exit2);

    const workday = await prisma.workDay.update({
      where: { id },
      data: {
        dayType: dayType as string,
        entry1,
        exit1,
        entry2,
        exit2,
        totalHours,
        notes,
      },
    });

    // Adjust abonated days if dayType changed
    if (oldWorkday) {
      const year = oldWorkday.date.getFullYear();
      const wasAbonada = oldWorkday.dayType === 'ABONADA';
      const isNowAbonada = dayType === 'ABONADA';

      if (!wasAbonada && isNowAbonada) {
        await prisma.abonatedDays.upsert({
          where: { userId_year: { userId: req.userId!, year } },
          update: { count: { increment: 1 } },
          create: { userId: req.userId!, year, count: 1, maxPerYear: 6 },
        });
      } else if (wasAbonada && !isNowAbonada) {
        const record = await prisma.abonatedDays.findUnique({
          where: { userId_year: { userId: req.userId!, year } },
        });
        if (record && record.count > 0) {
          await prisma.abonatedDays.update({
            where: { userId_year: { userId: req.userId!, year } },
            data: { count: { decrement: 1 } },
          });
        }
      }

      // Adjust bank hours if dayType changed
      const wasBancoHoras = oldWorkday.dayType === 'BANCO_HORAS';
      const isNowBancoHoras = dayType === 'BANCO_HORAS';

      if (!wasBancoHoras && isNowBancoHoras) {
        await prisma.bankHours.upsert({
          where: { userId: req.userId! },
          update: { balance: { increment: 1 } },
          create: { userId: req.userId!, balance: 1, maxDays: 3 },
        });
      } else if (wasBancoHoras && !isNowBancoHoras) {
        const bh = await prisma.bankHours.findUnique({ where: { userId: req.userId! } });
        if (bh && bh.balance > 0) {
          await prisma.bankHours.update({
            where: { userId: req.userId! },
            data: { balance: { decrement: 1 } },
          });
        }
      }
    }

    emitToUser(io, req.userId!, 'workday:updated', workday);
    emitToUser(io, req.userId!, 'dashboard:updated');

    res.json(workday);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/workdays/:id
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const workday = await prisma.workDay.findUnique({ where: { id } });

    if (!workday) {
      return res.status(404).json({ error: 'Workday not found' });
    }

    // Verify ownership
    if (workday.userId !== req.userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Decrement abonated days if needed
    if (workday.dayType === 'ABONADA') {
      const year = workday.date.getFullYear();
      const record = await prisma.abonatedDays.findUnique({
        where: { userId_year: { userId: req.userId!, year } },
      });
      if (record && record.count > 0) {
        await prisma.abonatedDays.update({
          where: { userId_year: { userId: req.userId!, year } },
          data: { count: { decrement: 1 } },
        });
      }
    }

    // Decrement bank hours if needed
    if (workday.dayType === 'BANCO_HORAS') {
      const bh = await prisma.bankHours.findUnique({ where: { userId: req.userId! } });
      if (bh && bh.balance > 0) {
        await prisma.bankHours.update({
          where: { userId: req.userId! },
          data: { balance: { decrement: 1 } },
        });
      }
    }

    await prisma.workDay.delete({ where: { id } });

    emitToUser(io, req.userId!, 'workday:deleted', { id });
    emitToUser(io, req.userId!, 'dashboard:updated');

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
