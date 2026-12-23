function checkItem(body, forUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Send a JSON body";
  }

  for (const field of ["title", "description"]) {
    if (!forUpdate || body[field] !== undefined) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        return field + " is required and cannot be empty";
      }
    }
  }

  if (body.priority !== undefined && !["Low", "Medium", "High"].includes(body.priority)) {
    return "Priority must be Low, Medium, or High";
  }

  if (body.status !== undefined && !["Pending", "Done"].includes(body.status)) {
    return "Status must be Pending or Done";
  }

  if (body.dueDate !== undefined && isNaN(Date.parse(body.dueDate))) {
    return "Due date must be a valid date";
  }

  return null;
}

module.exports = { checkItem };
