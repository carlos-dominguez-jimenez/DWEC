const display = document.querySelector("#display");
const buttons = document.querySelectorAll("button");

buttons.forEach((btn) => {
    btn.addEventListener("click", () =>{
        if(btn.id ==="=") {
            display.value = eval(display.value);
        }else if ( btn.id === "ac") {
            display.value = "";
        } else if ( btn.id == "ce") {
            display.value = display.value.slice(0, -1);
        } else if (btn.id === "raiz") {
            display.value = Math.sqrt(eval(display.value));
        } else {
            display.value += btn.id;
        }
    } )
} )