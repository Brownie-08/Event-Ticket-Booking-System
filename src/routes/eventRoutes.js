import { Router } from 'express';
import { initialize, book, cancel, status } from '../controllers/eventController.js';

const router = Router();

router.post('/initialize', initialize);
router.post('/book', book);
router.post('/cancel', cancel);
router.get('/status/:eventId', status);

export default router;
