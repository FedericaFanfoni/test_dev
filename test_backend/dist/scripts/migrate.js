"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const child_process_1 = require("child_process");
(0, child_process_1.exec)("npx prisma migrate deploy", (error, stdout, stderr) => {
    if (error) {
        console.error("Migration error", error);
        return;
    }
    console.log(stdout);
    console.error(stderr);
});
