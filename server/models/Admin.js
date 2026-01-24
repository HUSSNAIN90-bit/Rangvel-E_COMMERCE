import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    password: {
      type: String,
      required: true,
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  { timestamps: true }
);

adminSchema.pre("save", async function (next) {
  const Admin = this.constructor;
  const count = await Admin.countDocuments();
  if (this.isNew && count >= 2) {
    return next(new Error("Cannot create more than two admin accounts."));
  }
  next();
});

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
