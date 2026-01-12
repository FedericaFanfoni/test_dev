"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const prisma_1 = require("./lib/prisma");
(0, prisma_1.connectDB)();
app_1.default.listen(process.env.PORT, () => {
    console.log("http://localhost:" + process.env.PORT);
});
