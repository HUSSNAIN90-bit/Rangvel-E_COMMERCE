import User from "../models/User.js";

const getUserId = (req) => (req.user && req.user.id ? req.user.id : req.user);

const getAddresses = async (req, res) => {
  try {
    const userId = getUserId(req);
    const user = await User.findById(userId).select("addresses").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }
    const addresses = (user.addresses || []).map((a) => ({
      id: a._id.toString(),
      type: a.type || "home",
      title: a.title,
      name: a.name,
      address: a.address,
      city: a.city,
      state: a.state,
      postalCode: a.postalCode,
      country: a.country || "Pakistan",
      phone: a.phone,
      isDefault: !!a.isDefault,
    }));
    res.status(200).json({ status: "success", addresses });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const addAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const {
      type = "home",
      title,
      name,
      address,
      city,
      state,
      postalCode,
      country = "Pakistan",
      phone,
      isDefault = false,
    } = req.body;

    if (!title || !name || !address || !city || !state || !postalCode || !phone) {
      return res.status(400).json({
        message: "Missing required fields: title, name, address, city, state, postalCode, phone",
        status: "error",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    const newAddr = {
      type: ["home", "office", "other"].includes(type) ? type : "home",
      title: String(title).trim().slice(0, 50),
      name: String(name).trim().slice(0, 100),
      address: String(address).trim().slice(0, 200),
      city: String(city).trim().slice(0, 80),
      state: String(state).trim().slice(0, 80),
      postalCode: String(postalCode).trim().slice(0, 10),
      country: String(country || "Pakistan").trim().slice(0, 80),
      phone: String(phone).trim().slice(0, 20),
      isDefault: Boolean(isDefault),
    };

    user.addresses = user.addresses || [];
    if (newAddr.isDefault) {
      user.addresses.forEach((a) => { a.isDefault = false; });
    }
    user.addresses.push(newAddr);
    await user.save();

    const added = user.addresses[user.addresses.length - 1];
    res.status(201).json({
      status: "success",
      message: "Address added",
      address: {
        id: added._id.toString(),
        ...newAddr,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const updateAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const body = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    const idx = (user.addresses || []).findIndex((a) => a._id.toString() === id);
    if (idx === -1) {
      return res.status(404).json({ message: "Address not found", status: "error" });
    }

    const a = user.addresses[idx];
    if (body.type !== undefined) a.type = ["home", "office", "other"].includes(body.type) ? body.type : a.type;
    if (body.title !== undefined) a.title = String(body.title).trim().slice(0, 50);
    if (body.name !== undefined) a.name = String(body.name).trim().slice(0, 100);
    if (body.address !== undefined) a.address = String(body.address).trim().slice(0, 200);
    if (body.city !== undefined) a.city = String(body.city).trim().slice(0, 80);
    if (body.state !== undefined) a.state = String(body.state).trim().slice(0, 80);
    if (body.postalCode !== undefined) a.postalCode = String(body.postalCode).trim().slice(0, 10);
    if (body.country !== undefined) a.country = String(body.country).trim().slice(0, 80);
    if (body.phone !== undefined) a.phone = String(body.phone).trim().slice(0, 20);
    if (body.isDefault === true) {
      user.addresses.forEach((addr) => { addr.isDefault = false; });
      a.isDefault = true;
    }

    await user.save();

    res.status(200).json({
      status: "success",
      message: "Address updated",
      address: {
        id: a._id.toString(),
        type: a.type,
        title: a.title,
        name: a.name,
        address: a.address,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: a.country,
        phone: a.phone,
        isDefault: !!a.isDefault,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    user.addresses = (user.addresses || []).filter((a) => a._id.toString() !== id);
    await user.save();

    res.status(200).json({ status: "success", message: "Address deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const setDefaultAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    const addr = (user.addresses || []).find((a) => a._id.toString() === id);
    if (!addr) {
      return res.status(404).json({ message: "Address not found", status: "error" });
    }

    user.addresses.forEach((a) => { a.isDefault = a._id.toString() === id; });
    await user.save();

    res.status(200).json({ status: "success", message: "Default address updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

export default {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
