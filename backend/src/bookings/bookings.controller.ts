import { Router, Request, Response } from 'express';
import { BookingsService } from './bookings.service';

const router = Router();
const bookingsService = new BookingsService();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { packageId, passengers, passengerName, passengerEmail } = req.body;

    if (!packageId || !passengers || !passengerName || !passengerEmail) {
      return res.status(400).json({
        error: 'Missing required fields: packageId, passengers, passengerName, passengerEmail',
      });
    }

    if (passengers < 1) {
      return res.status(400).json({ error: 'Passengers must be at least 1' });
    }

    const result = await bookingsService.create({
      packageId,
      passengers,
      passengerName,
      passengerEmail,
    });

    if (!result.success) {
      return res.status(409).json({
        error: result.error,
        currentAvailability: result.currentAvailability,
      });
    }

    res.status(201).json(result.booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const booking = await bookingsService.findOne(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

export default router;
