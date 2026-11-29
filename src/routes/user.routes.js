import { Router } from "express";

import {
  getUsers,
  getUser,
  createUserForm,
  createUser,
  editUserForm,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";

const router = Router();

// Users list
router.get("/", getUsers);

// Create user
router.get("/create", createUserForm);
router.post("/", createUser);

// Edit user
router.get("/:id/edit", editUserForm);
router.patch("/:id", updateUser);

// User details
router.get("/:id", getUser);

// Delete user
router.delete("/:id", deleteUser);

export default router;
