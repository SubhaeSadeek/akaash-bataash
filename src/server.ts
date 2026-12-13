import { app } from "./app";
import { initDB } from "./config/db";
import config from "./config/env";
const port = config.port || 3000;

const main = async () => {
  await initDB();

  app.listen(port, () => {
    console.log(`the server is listening to port ${port}`);
  });
};

main();
