export const generateRandomString = (len = 100) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const length = chars.length;

  let random = "";

  for (let i = 0; i < len; i++) {
    let randomPosition = Math.ceil(Math.random() * (length - 1));
    random += chars[randomPosition];
  }

  return random;
};

export const generateDateTime = (min) => {
  const date = new Date();
  date.setMinutes(date.getMinutes() + Number(min));

  return date;
};
