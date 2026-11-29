import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

// GET /users
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find();

    res.render("users/index", {
      title: "Users",
      users,
    });
  } catch (error) {
    next(error);
  }
};

// GET /users/:id
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.render("users/show", {
      title: "User Details",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /users/create
const createUserForm = (req, res) => {
  res.render("users/create", {
    title: "Create User",
  });
};

// POST /users
const createUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    await User.create({
      name,
      email,
      password,
    });

    res.redirect("/users");
  } catch (error) {
    next(error);
  }
};

// GET /users/:id/edit
const editUserForm = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.render("users/edit", {
      title: "Edit User",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /users/:id
const updateUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.redirect("/users");
  } catch (error) {
    next(error);
  }
};

// DELETE /users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.redirect("/users");
  } catch (error) {
    next(error);
  }
};

export {
  getUsers,
  getUser,
  createUserForm,
  createUser,
  editUserForm,
  updateUser,
  deleteUser,
};
