import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import axios from 'axios';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

interface BrasilApiHoliday {
  date: string;
  name: string;
  type: string;
  weekday: string;
}

// Fetch from Brasil API and save to DB
async function fetchAndSaveNationalHolidays(year: number, userId: string) {
  try {
    const response = await axios.get<BrasilApiHoliday[]>(
      `https://brasilapi.com.br/api/feriados/v1/${year}`
    );
    const holidays = response.data;

    for (const h of holidays) {
      const date = new Date(`${h.date}T12:00:00.000Z`);
      await prisma.holiday.upsert({
        where: { userId_date_scope: { userId, date, scope: 'NACIONAL' } },
        update: { name: h.name },
        create: {
          userId,
          date,
          name: h.name,
          scope: 'NACIONAL',
          description: `Feriado nacional - ${h.weekday}`,
          isManual: false,
        },
      });
    }
    return true;
  } catch (err) {
    console.error('Failed to fetch from Brasil API:', err);
    return false;
  }
}

// GET /api/holidays/:year
router.get('/:year', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
      res.status(400).json({ error: 'Invalid year' });
      return;
    }

    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59);

    // Check if we already have national holidays for this year
    const existingNational = await prisma.holiday.count({
      where: {
        userId: req.userId,
        scope: 'NACIONAL',
        date: { gte: start, lte: end },
        isManual: false,
      },
    });

    // If not cached yet, fetch from Brasil API
    if (existingNational === 0) {
      await fetchAndSaveNationalHolidays(year, req.userId!);
    }

    const holidays = await prisma.holiday.findMany({
      where: {
        userId: req.userId,
        date: { gte: start, lte: end },
      },
      orderBy: { date: 'asc' },
    });

    res.json(holidays);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/holidays — Add manual holiday
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { date, name, scope, description } = req.body;

    const parsedDate = new Date(date);
    parsedDate.setUTCHours(12, 0, 0, 0);

    const holiday = await prisma.holiday.create({
      data: {
        userId: req.userId!,
        date: parsedDate,
        name,
        scope: (scope as string) || 'PERSONALIZADO',
        description,
        isManual: true,
      },
    });

    res.status(201).json(holiday);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Holiday already exists for this date and scope' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// POST /api/holidays/sync/:year — Force sync national holidays from Brasil API
router.post('/sync/:year', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
      res.status(400).json({ error: 'Invalid year' });
      return;
    }

    const success = await fetchAndSaveNationalHolidays(year, req.userId!);
    if (!success) {
      res.status(502).json({ error: 'Falha ao buscar feriados da Brasil API' });
      return;
    }

    // Return all holidays for the year
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59);
    const holidays = await prisma.holiday.findMany({
      where: {
        userId: req.userId,
        date: { gte: start, lte: end },
      },
      orderBy: { date: 'asc' },
    });

    res.json({ message: `Feriados de ${year} sincronizados com sucesso!`, holidays });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/holidays/:id — Delete manual holiday
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const holiday = await prisma.holiday.findUnique({ where: { id } });
    if (!holiday || holiday.userId !== req.userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    await prisma.holiday.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
