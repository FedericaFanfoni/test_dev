import { exec } from "child_process";

exec("npx prisma migrate deploy", (error, stdout, stderr) => {
  if (error) {
    console.error("Migration error", error);
    return;
  }

  console.log(stdout);
  console.error(stderr);
});