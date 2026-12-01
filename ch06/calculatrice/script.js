const display = document.querySelector("#display");
const keypad = document.querySelector(".keypad");

let displayValue = "0";
let firstOperand = null;
let operator = null;
let waitingForOperand = false;
let lastOperand = null;
let hasError = false;

function render() {
    display.textContent = displayValue.replace(".", ",");
    display.style.fontSize = displayValue.length > 9
        ? `${Math.max(32, 64 - (displayValue.length - 9) * 3)}px`
        : "";

    keypad.querySelectorAll('[data-action="operator"]').forEach((button) => {
        button.classList.toggle(
            "is-selected",
            !waitingForOperand && button.dataset.value === operator,
        );
    });
}

function clear() {
    displayValue = "0";
    firstOperand = null;
    operator = null;
    waitingForOperand = false;
    lastOperand = null;
    hasError = false;
    render();
}

function inputDigit(digit) {
    if (hasError || waitingForOperand) {
        displayValue = digit;
        waitingForOperand = false;
        hasError = false;
    } else if (displayValue === "0") {
        displayValue = digit;
    } else if (displayValue.replace("-", "").length < 12) {
        displayValue += digit;
    }
    render();
}

function inputDecimal() {
    if (hasError || waitingForOperand) {
        displayValue = "0.";
        waitingForOperand = false;
        hasError = false;
    } else if (!displayValue.includes(".")) {
        displayValue += ".";
    }
    render();
}

function calculate(left, right, operation) {
    let result;
    switch (operation) {
        case "+":
            result = left + right;
            break;
        case "-":
            result = left - right;
            break;
        case "*":
            result = left * right;
            break;
        case "/":
            if (right === 0) {
                return null;
            }
            result = left / right;
            break;
        default:
            return right;
    }

    return Number.isFinite(result) ? Number(result.toPrecision(12)) : null;
}

function showResult(result) {
    if (result === null) {
        displayValue = "Erreur";
        hasError = true;
    } else {
        displayValue = String(result);
    }
}

function chooseOperator(nextOperator) {
    const inputValue = Number(displayValue);
    if (!Number.isFinite(inputValue)) {
        clear();
        return;
    }

    if (operator && !waitingForOperand) {
        const result = calculate(firstOperand, inputValue, operator);
        showResult(result);
        if (result === null) {
            operator = null;
            firstOperand = null;
            render();
            return;
        }
        firstOperand = result;
    } else {
        firstOperand = inputValue;
    }

    operator = nextOperator;
    waitingForOperand = true;
    lastOperand = null;
    render();
}

function performEquals() {
    if (!operator || firstOperand === null || hasError) {
        return;
    }

    const secondOperand = waitingForOperand ? firstOperand : Number(displayValue);
    const result = calculate(firstOperand, secondOperand, operator);
    lastOperand = { operator, operand: secondOperand };
    showResult(result);
    firstOperand = null;
    operator = null;
    waitingForOperand = true;
    render();
}

function repeatEquals() {
    if (!lastOperand || hasError) {
        return;
    }

    const result = calculate(
        Number(displayValue),
        lastOperand.operand,
        lastOperand.operator,
    );
    showResult(result);
    waitingForOperand = true;
    render();
}

function toggleSign() {
    if (hasError || displayValue === "0") {
        return;
    }
    displayValue = displayValue.startsWith("-")
        ? displayValue.slice(1)
        : `-${displayValue}`;
    render();
}

function applyPercent() {
    if (hasError) {
        return;
    }
    const result = Number(displayValue) / 100;
    showResult(Number.isFinite(result) ? Number(result.toPrecision(12)) : null);
    render();
}

function backspace() {
    if (hasError || waitingForOperand) {
        clear();
        return;
    }
    displayValue = displayValue.length > 1
        ? displayValue.slice(0, -1)
        : "0";
    if (displayValue === "-") {
        displayValue = "0";
    }
    render();
}

function activate(action, value) {
    switch (action) {
        case "digit":
            inputDigit(value);
            break;
        case "decimal":
            inputDecimal();
            break;
        case "operator":
            chooseOperator(value);
            break;
        case "equals":
            if (operator) {
                performEquals();
            } else {
                repeatEquals();
            }
            break;
        case "clear":
            clear();
            break;
        case "sign":
            toggleSign();
            break;
        case "percent":
            applyPercent();
            break;
        default:
            break;
    }
}

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    activate(button.dataset.action, button.dataset.value);
});

document.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) {
        inputDigit(event.key);
    } else if (event.key === "." || event.key === ",") {
        inputDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        activate("equals");
    } else if (event.key === "%") {
        applyPercent();
    } else if (event.key === "Escape") {
        clear();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        backspace();
    }
});

render();
