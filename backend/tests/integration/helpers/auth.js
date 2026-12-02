
const request = require("supertest");

const app = require("../../../src/app");

const {
  TEST_PASSWORD
} = require("./fixtures");

async function loginAs(user) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: user.email,
      password: TEST_PASSWORD
    });

  if (response.status !== 200) {
    throw new Error(
      `Test login failed: ${response.status}`
    );
  }

  return response.body.data.accessToken;
}

module.exports = {
  loginAs
};
