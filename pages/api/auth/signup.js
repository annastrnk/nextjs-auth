import { hashPassword } from "../../../lib/auth";
import { connectToDatabase } from "../../../lib/db";

async function handler(req, res) {
  if (req.method !== "POST") {
    return;
  }
  const data = req.body;
  const { email, password } = data;

  if (
    !email ||
    !email.includes("@") ||
    !password ||
    password.trim().length < 7
  ) {
    res.status(422).json({
      message:
        "Imvald input = password should also be ar least 7 characters long",
    });
    return;
  }

  const client = await connectToDatabase();
  const db = client.db();

  const existingUser = await db.collection('users').findOne({email:email})
  if (existingUser) {
    res.status(422).json({message:'User exist already!'})
    client.close()
    return
  }

  const hasgedPassword = await hashPassword(password);

  const result = await db.collection("users").insertOne({
    email: email,
    password: hasgedPassword,
  });

  res.status(201).json({ message: "Created user!" });
  client.close()
}
export default handler;
