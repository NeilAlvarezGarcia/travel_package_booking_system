import { Router, Request, Response } from 'express';
import { PackagesService } from './packages.service';

const router = Router();
const packagesService = new PackagesService();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await packagesService.findAll();
    res.json(result);
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({ error: 'Failed to fetch packages' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const pkg = await packagesService.findOne(req.params.id);
    if (!pkg) {
      return res.status(404).json({ error: 'Package not found' });
    }
    res.json(pkg);
  } catch (error) {
    console.error('Error fetching package:', error);
    res.status(500).json({ error: 'Failed to fetch package' });
  }
});

router.get('/:id/availability', async (req: Request, res: Response) => {
  try {
    const passengers = parseInt(req.query.passengers as string) || 1;
    const result = await packagesService.checkAvailability(req.params.id, passengers);
    res.json(result);
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({ error: 'Failed to check availability' });
  }
});

export default router;
export { packagesService };
