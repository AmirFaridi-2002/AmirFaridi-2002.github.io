(() => {
  const lab = document.querySelector("#starrocks-reference #key-lab");
  if (!lab) return;
  const writes = lab.querySelector("#writes");
  const rows = lab.querySelectorAll("tbody tr");
  function replay() {
    const amounts = [12, 15, 15].slice(0, Number(writes.value));
    const sum = (values) => values.reduce((total, value) => total + value, 0);
    const models = [amounts, amounts.slice(-1), [sum(amounts)]];
    models.forEach((values, i) => {
      rows[i].cells[1].textContent = values.join(", ");
      rows[i].cells[2].textContent = sum(values);
    });
  }
  lab.querySelector(".lab-controls").hidden = false;
  writes.addEventListener("change", replay);
  replay();
})();
