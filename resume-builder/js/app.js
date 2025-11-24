// Initialize the modular form logic if present
window.addEventListener('DOMContentLoaded', ()=>{
  if(window.IWP && window.IWP.form && typeof window.IWP.form.bindForm === 'function'){
    window.IWP.form.bindForm();
  }
});
