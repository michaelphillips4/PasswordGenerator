    const showTick = document.getElementById("showTick");
        const guidOutput = document.getElementById("guidOutput");

        const copyValue = () => {
            const guid = guidOutput.textContent;
            navigator.clipboard.writeText(guid);
            showTick.textContent = "✔";
        }

        const errorOutput = document.getElementById("error");
        const totalLength = document.getElementById("totalLength");
        const countInputs = ["upperCount", "lowerCount", "digitCount", "specialCount"]
            .map(id => document.getElementById(id));

        const readCount = input => {
            const value = Number(input.value);
            const max = Number(input.max);
            if (input.value.trim() === "" || !Number.isInteger(value) || value < 0 || value > max) {
                throw new Error(`${input.labels[0].textContent} must be a whole number between 0 and ${max}.`);
            }
            return value;
        };

        const updateTotal = () => {
            const total = countInputs.reduce((sum, input) => sum + (Number(input.value) || 0), 0);
            totalLength.textContent = `Total length: ${total}`;
        };
        countInputs.forEach(input => input.addEventListener("input", updateTotal));
        updateTotal();

        const bulkCheck = document.getElementById("bulkCheck");
        const createBtn = document.getElementById("createBtn");
        const updateButtonText = () => {
            createBtn.textContent = bulkCheck.checked ? "Create Passwords" : "Create Password";
        };
        bulkCheck.addEventListener("change", updateButtonText);
        updateButtonText();

        const showError = message => {
            errorOutput.textContent = message;
            document.getElementById("guidContainer").style.visibility = "hidden";
        };

        const createStrongPassword = () => {
            const pick = chars =>
                chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length];

            let upper, lower, digits, special;
            try {
                [upper, lower, digits, special] = countInputs.map(readCount);
            } catch (e) {
                showError(e.message);
                return;
            }
            if (upper + lower + digits + special === 0) {
                showError("Select at least one character.");
                return;
            }
            errorOutput.textContent = "";

            const generateOne = () => {
                const password = [
                    ...Array.from({ length: lower }, () => pick("abcdefghijklmnopqrstuvwxyz")),
                    ...Array.from({ length: upper }, () => pick("ABCDEFGHIJKLMNOPQRSTUVWXYZ")),
                    ...Array.from({ length: digits }, () => pick("0123456789")),
                    ...Array.from({ length: special }, () => pick("$%"))
                ];

                // Shuffle the characters
                for (let i = password.length - 1; i > 0; i--) {
                    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
                    [password[i], password[j]] = [password[j], password[i]];
                }
                return password.join("");
            };

            const count = document.getElementById("bulkCheck").checked ? 100 : 1;
            guidOutput.textContent = Array.from({ length: count }, generateOne).join("\n");
            document.getElementById("guidContainer").style.visibility = "visible";
            showTick.textContent = "";
        }; 