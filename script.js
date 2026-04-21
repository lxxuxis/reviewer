const pdfUpload = document.getElementById("pdfUpload");
const quizContainer = document.getElementById("quizContainer");

pdfUpload.addEventListener("change", handleFile);

function handleFile(event) {
  const file = event.target.files[0];

  if (file.type !== "application/pdf") {
    alert("Please upload a PDF file.");
    return;
  }

  const reader = new FileReader();

  reader.onload = function () {
    const typedarray = new Uint8Array(this.result);

    pdfjsLib.getDocument(typedarray).promise.then(pdf => {
      let textContent = "";

      let pages = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        pages.push(
          pdf.getPage(i).then(page =>
            page.getTextContent().then(text => {
              return text.items.map(item => item.str).join(" ");
            })
          )
        );
      }

      Promise.all(pages).then(results => {
        textContent = results.join(" ");
        generateQuiz(textContent);
      });
    });
  };

  reader.readAsArrayBuffer(file);
}

function generateQuiz(text) {
  quizContainer.innerHTML = "";

  const sentences = text.split(".").filter(s => s.length > 20);

  sentences.slice(0, 5).forEach((sentence, index) => {
    const correct = sentence.trim();

    let options = generateOptions(correct);

    const div = document.createElement("div");

    div.innerHTML = `<h3>Q${index + 1}: What does this mean?</h3>`;

    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.innerText = opt;

      btn.onclick = () => {
        if (opt === correct) {
          btn.classList.add("correct");
        } else {
          btn.classList.add("wrong");
          alert("Correct answer:\n" + correct);
        }
      };

      div.appendChild(btn);
    });

    quizContainer.appendChild(div);
  });
}

function generateOptions(correct) {
  let options = [correct];

  for (let i = 0; i < 3; i++) {
    options.push(correct + " (variation " + (i + 1) + ")");
  }

  return shuffle(options);
}

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}