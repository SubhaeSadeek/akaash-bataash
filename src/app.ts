import express, {
  type Application,
  type Request,
  type Response,
} from "express";

export const app: Application = express();

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "data read successfully",
    data: {
      name: "safwaan and anaas brothers",
      address: {
        house: "465/1",
        road: 25,
        area: "Nirala Residential Area, Khulna",
      },
    },
  });
});
