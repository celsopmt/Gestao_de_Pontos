import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/backup', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const workdays = await prisma.workDay.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'asc' },
    });
    const holidays = await prisma.holiday.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'asc' },
    });
    const bankHours = await prisma.bankHours.findMany({
      where: { userId: req.userId },
    });
    const abonatedDays = await prisma.abonatedDays.findMany({
      where: { userId: req.userId },
    });

    const backup = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      data: {
        workdays,
        holidays,
        bankHours,
        abonatedDays,
      },
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=backup_gestao_pontos_${new Date().toISOString().split('T')[0]}.json`);
    res.json(backup);
  } catch (error) {
    console.error('Backup error:', error);
    res.status(500).json({ error: 'Failed to create backup' });
  }
});

router.post('/restore', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { workdays, holidays, bankHours, abonatedDays } = req.body.data;

    if (workdays) {
      for (const w of workdays) {
        await prisma.workDay.create({
          data: {
            ...w,
            userId: req.userId!,
          },
        });
      }
    }

    if (holidays) {
      for (const h of holidays) {
        await prisma.holiday.create({
          data: {
            ...h,
            userId: req.userId!,
          },
        });
      }
    }

    if (bankHours && bankHours.length > 0) {
      for (const bh of bankHours) {
        await prisma.bankHours.upsert({
          where: { userId: req.userId! },
          update: { ...bh, userId: req.userId! },
          create: { ...bh, userId: req.userId! },
        });
      }
    }

    if (abonatedDays) {
      for (const ad of abonatedDays) {
        await prisma.abonatedDays.upsert({
          where: { userId_year: { userId: req.userId!, year: ad.year } },
          update: { ...ad, userId: req.userId! },
          create: { ...ad, userId: req.userId! },
        });
      }
    }

    res.json({ success: true, message: 'Backup restored successfully' });
  } catch (error) {
    console.error('Restore error:', error);
    res.status(500).json({ error: 'Failed to restore backup' });
  }
});

export default router;