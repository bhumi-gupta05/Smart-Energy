const coldAdvice = [
  'It is quite cool today! Consider turning off the aircon and opening windows.',
  'You may not need a fan or aircon. Enjoy the natural cool air!',
];

const moderateAdvice = [
  'The temperature is moderate. A fan should be enough to keep you comfortable.',
  'Try using a fan instead of aircon to save energy.',
  'Keep the aircon at 25-26°C if needed, but a fan is a better option.',
];

const hotAdvice = [
  'It is hot today! If using aircon, set it to 25-26°C for efficiency.',
  'Close curtains to block out heat and reduce cooling needs.',
  'Consider using a fan along with the aircon to save energy.',
];

export function getEnergyAdvice(temp) {
  if (temp < 25) {
    return coldAdvice;
  } else if (temp < 28) {
    return moderateAdvice;
  } else {
    return hotAdvice;
  }
}
