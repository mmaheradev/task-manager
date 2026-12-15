import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  profileUpdateValidation,
  changePasswordValidation,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/profile').get(getProfile).put(profileUpdateValidation, updateProfile);
router.put('/change-password', changePasswordValidation, changePassword);

export default router;
