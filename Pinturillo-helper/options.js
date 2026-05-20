document.getElementById("save").onclick = async () => {
  await chrome.storage.local.set({
    ghOwner: owner.value,
    ghRepo: repo.value,
    ghToken: token.value
  });

  alert("Guardado");
};