/** @type {import('tailwindcss').Config} */
const tailwindConfig = {
  theme: {
    extend: {
      fontSize: {
        "10xl": "10rem", // 160px
        "11xl": "12rem", // 192px
        "12xl": "14rem", // 224px
      },
      colors: {
        beige: "#F6EFE4",
        customGreen: "#5B7766", // Fixed to camelCase
      },
    },
  },
  plugins: [],
};

export default tailwindConfig;
