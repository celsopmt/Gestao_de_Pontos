import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { year } = req.query;
    const y = parseInt(year as string) || new Date().getFullYear();

    const startOfYear = new Date(y, 0, 1);
    const endOfYear = new Date(y, 11, 31, 23, 59, 59);

    const workdays = await prisma.workDay.findMany({
      where: {
        userId: req.userId,
        date: { gte: startOfYear, lte: endOfYear },
      },
      orderBy: { date: 'asc' },
    });

    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const monthWorkdays = workdays.filter(
        w => w.date.getMonth() === i && w.totalHours && w.totalHours > 0
      );
      const totalHours = monthWorkdays.reduce((sum, w) => sum + (w.totalHours || 0), 0);
      const daysWorked = monthWorkdays.length;
      const avgDaily = daysWorked > 0 ? totalHours / daysWorked : 0;

      const byType = {
        normal: monthWorkdays.filter(w => w.dayType === 'NORMAL').length,
        abonada: monthWorkdays.filter(w => w.dayType === 'ABONADA').length,
        falta: monthWorkdays.filter(w => w.dayType === 'FALTA').length,
        folga: monthWorkdays.filter(w => w.dayType === 'FOLGA').length,
        meioPeriodo: monthWorkdays.filter(w => w.dayType === 'MEIO_PERIODO').length,
        sobreaviso: monthWorkdays.filter(w => w.dayType === 'SOBREAVISO').length,
      };

      return {
        month: i + 1,
        totalHours: Math.round(totalHours * 100) / 100,
        daysWorked,
        avgDaily: Math.round(avgDaily * 100) / 100,
        byType,
      };
    });

    const yearTotal = monthlyData.reduce((sum, m) => sum + m.totalHours, 0);
    const yearDays = monthlyData.reduce((sum, m) => sum + m.daysWorked, 0);
    const yearAvg = yearDays > 0 ? yearTotal / yearDays : 0;

    const allTimeWorkdays = await prisma.workDay.findMany({
      where: {
        userId: req.userId,
        totalHours: { not: null },
      },
      orderBy: { date: 'asc' },
    });

    const yearlyComparison = Array.from({ length: 3 }, (_, i) => {
      const targetYear = y - i;
      const ys = new Date(targetYear, 0, 1);
      const ye = new Date(targetYear, 11, 31, 23, 59, 59);
      const yearWorkdays = allTimeWorkdays.filter(
        w => w.date >= ys && w.date <= ye
      );
      const total = yearWorkdays.reduce((sum, w) => sum + (w.totalHours || 0), 0);
      return {
        year: targetYear,
        totalHours: Math.round(total * 100) / 100,
        daysWorked: yearWorkdays.length,
      };
    }).reverse();

    const dayTypeDistribution: Record<string, number> = { normal: 0, abonada: 0, falta: 0, folga: 0, meio_periodo: 0, sobreaviso: 0 };
    workdays.forEach(w => {
      const key = w.dayType.toLowerCase();
      if (key in dayTypeDistribution) {
        dayTypeDistribution[key]++;
      }
    })

    res.json({
      year: y,
      monthlyData,
      yearSummary: {
        totalHours: Math.round(yearTotal * 100) / 100,
        daysWorked: yearDays,
        avgDaily: Math.round(yearAvg * 100) / 100,
      },
      yearlyComparison,
      dayTypeDistribution,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;