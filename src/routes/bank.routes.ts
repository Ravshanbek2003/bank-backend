import { Router } from 'express'

import { BankController } from '../controllers'
import { asyncHandler } from '../utils'

const router = Router()

router.get('/', asyncHandler(BankController.getBanks))
router.get('/:slug', asyncHandler(BankController.getBank))
router.put('/:slug/sources', asyncHandler(BankController.updateBankSources))

export const bankRoutes = { path: '/api/banks', router }
