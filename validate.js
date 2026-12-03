
export function validateDish(body) {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return ["Send a JSON object with name, price and veg"];
  }

  const problems = [];
  const { name, price, veg } = body;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 60
  ) {
    problems.push("name must be text of 2 to 60 characters");
  }

  if (
    !Number.isInteger(price) ||
    price < 1 ||
    price > 5000
  ) {
    problems.push("price must be a whole number of rupees from 1 to 5000");
  }

  if (typeof veg !== "boolean") {
    problems.push("veg must be true or false");
  }

  return problems;
}
