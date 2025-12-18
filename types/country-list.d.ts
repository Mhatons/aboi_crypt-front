declare module 'country-list' {
  interface Country {
    code: string
    name: string
  }
  
  function getData(): Country[]
  
  export { getData, Country }
} 