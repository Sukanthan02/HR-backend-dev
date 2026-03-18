const bcrypt = require("bcrypt");

const newPassword = "Admin@123";
const hashedPassword = bcrypt.hashSync(newPassword, 8);

console.log(hashedPassword);
