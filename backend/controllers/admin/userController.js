import User from "../../models/User.js";

export const getAllUser = async (req, res) => {
  try {
    const users = await User.find();
    res.json(
      users.map(
        ({
          _id,
          name,
          username,
          email,
          profilePic,
          isVerified,
          createdAt,
        }) => ({ _id, name, username, email, profilePic, isVerified, createdAt }),
      ),
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      profilePic: updatedUser.profilePic,
      isVerified: updatedUser.isVerified,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};