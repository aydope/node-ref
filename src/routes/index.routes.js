import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    ok: true,
    serviceWorkerVersion: req.app.locals.swVer ?? 0,
  });
});

export default router;
