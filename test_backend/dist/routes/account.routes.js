"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const account_controller_1 = require("../controllers/account.controller");
const multer_1 = require("../lib/multer");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const account_schema_1 = require("../models/account.schema");
const router = (0, express_1.Router)();
router.get("/", auth_middleware_1.authGuard, (0, validate_middleware_1.validateBodyRequest)(account_schema_1.emailSchema), account_controller_1.accountController.getByEmail);
// router.patch("/upload-profile-image", authGuard, )
router.post("/upload-profile-image", auth_middleware_1.authGuard, multer_1.upload.single("profile_image"), account_controller_1.accountController.uploadProfileImage);
exports.default = router;
