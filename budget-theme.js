'use strict';
window.BudgetTheme=(()=>{
  function apply(theme){
    const t=theme==='light'?'light':'dark'
    document.documentElement.setAttribute('data-theme',t)
    const meta=document.querySelector('meta[name="theme-color"]')
    if(meta)meta.setAttribute('content',t==='light'?'#f8f9fb':'#080c12')
    return t
  }
  function get(){
    try{return localStorage.getItem('bm_theme')==='light'?'light':'dark'}catch{return 'dark'}
  }
  function set(theme){
    const t=apply(theme)
    try{localStorage.setItem('bm_theme',t)}catch{}
    return t
  }
  function toggle(){return set(get()==='dark'?'light':'dark')}
  apply(get())
  window.addEventListener('storage',e=>{if(e.key==='bm_theme')apply(e.newValue)})
  return {get,set,toggle,apply}
})()
