/**
 * Client-side IndexedDB store for browser-uploaded Certificates, Projects, and Hackathons.
 * Persists images, presentation files, and metadata locally across refreshes on this device.
 * (For public GitHub Pages visitors, place assets in assets/ and add to data.js.)
 */
(function () {
  "use strict";

  var DB_NAME = "portfolio-certificates-db";
  var DB_VERSION = 3;
  var ITEMS_STORE = "custom_items";
  var PHOTOS_STORE = "card_photos";
  var PROJECTS_STORE = "custom_projects";
  var HACKATHONS_STORE = "custom_hackathons";

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB is not supported in this browser."));
        return;
      }

      var request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(ITEMS_STORE)) {
          db.createObjectStore(ITEMS_STORE, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(PHOTOS_STORE)) {
          db.createObjectStore(PHOTOS_STORE, { keyPath: "cardId" });
        }
        if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
          db.createObjectStore(PROJECTS_STORE, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(HACKATHONS_STORE)) {
          db.createObjectStore(HACKATHONS_STORE, { keyPath: "id" });
        }
      };

      request.onsuccess = function () {
        resolve(request.result);
      };

      request.onerror = function () {
        reject(request.error || new Error("Could not open local store."));
      };
    });
  }

  function withStore(storeName, mode, operation) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(storeName, mode);
        var store = tx.objectStore(storeName);
        var request = operation(store);

        tx.oncomplete = function () {
          db.close();
          resolve(request ? request.result : undefined);
        };
        tx.onerror = function () {
          db.close();
          reject(tx.error || new Error("Storage transaction failed."));
        };
      });
    });
  }

  function compressImage(file, maxWidth, quality) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//i.test(file.type)) {
        reject(new Error("Please select an image file (JPG, PNG, or WebP)."));
        return;
      }

      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("Could not read the selected image."));
      };
      reader.onload = function () {
        var dataUrl = reader.result;
        var img = new Image();
        img.onerror = function () {
          resolve(dataUrl);
        };
        img.onload = function () {
          var width = img.naturalWidth || img.width;
          var height = img.naturalHeight || img.height;
          if (!width || !height || width <= maxWidth) {
            resolve(dataUrl);
            return;
          }

          var ratio = maxWidth / width;
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(width * ratio);
          canvas.height = Math.round(height * ratio);

          var ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(dataUrl);
            return;
          }

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            var outputType =
              file.type === "image/png" ? "image/png" : "image/jpeg";
            resolve(canvas.toDataURL(outputType, quality));
          } catch (_err) {
            resolve(dataUrl);
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataUrl(file, maxBytes) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error("No file selected."));
        return;
      }
      if (maxBytes && file.size > maxBytes) {
        reject(
          new Error(
            "File is too large for browser storage (max " +
              Math.round(maxBytes / (1024 * 1024)) +
              " MB)."
          )
        );
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("Could not read the selected file."));
      };
      reader.onload = function () {
        resolve({ name: file.name, dataUrl: reader.result });
      };
      reader.readAsDataURL(file);
    });
  }

  /* Certificates & Extracurricular */
  function getCustomItems() {
    return withStore(ITEMS_STORE, "readonly", function (store) {
      return store.getAll();
    })
      .then(function (items) {
        return Array.isArray(items) ? items : [];
      })
      .catch(function () {
        return [];
      });
  }

  function addCustomItem(item) {
    return withStore(ITEMS_STORE, "readwrite", function (store) {
      return store.put(item);
    });
  }

  function removeCustomItem(id) {
    return withStore(ITEMS_STORE, "readwrite", function (store) {
      return store.delete(id);
    });
  }

  function getCardPhotos() {
    return withStore(PHOTOS_STORE, "readonly", function (store) {
      return store.getAll();
    })
      .then(function (records) {
        var map = {};
        if (Array.isArray(records)) {
          records.forEach(function (rec) {
            if (rec && rec.cardId && rec.dataUrl) {
              map[rec.cardId] = rec.dataUrl;
            }
          });
        }
        return map;
      })
      .catch(function () {
        return {};
      });
  }

  function setCardPhoto(cardId, dataUrl) {
    return withStore(PHOTOS_STORE, "readwrite", function (store) {
      return store.put({ cardId: cardId, dataUrl: dataUrl });
    });
  }

  function removeCardPhoto(cardId) {
    return withStore(PHOTOS_STORE, "readwrite", function (store) {
      return store.delete(cardId);
    });
  }

  /* Projects */
  function getCustomProjects() {
    return withStore(PROJECTS_STORE, "readonly", function (store) {
      return store.getAll();
    })
      .then(function (items) {
        return Array.isArray(items) ? items : [];
      })
      .catch(function () {
        return [];
      });
  }

  function addCustomProject(project) {
    return withStore(PROJECTS_STORE, "readwrite", function (store) {
      return store.put(project);
    });
  }

  function removeCustomProject(id) {
    return withStore(PROJECTS_STORE, "readwrite", function (store) {
      return store.delete(id);
    });
  }

  /* Hackathons */
  function getCustomHackathons() {
    return withStore(HACKATHONS_STORE, "readonly", function (store) {
      return store.getAll();
    })
      .then(function (items) {
        return Array.isArray(items) ? items : [];
      })
      .catch(function () {
        return [];
      });
  }

  function addCustomHackathon(entry) {
    return withStore(HACKATHONS_STORE, "readwrite", function (store) {
      return store.put(entry);
    });
  }

  function removeCustomHackathon(id) {
    return withStore(HACKATHONS_STORE, "readwrite", function (store) {
      return store.delete(id);
    });
  }

  window.PortfolioCertStore = {
    compressImage: compressImage,
    readFileAsDataUrl: readFileAsDataUrl,
    getCustomItems: getCustomItems,
    addCustomItem: addCustomItem,
    removeCustomItem: removeCustomItem,
    getCardPhotos: getCardPhotos,
    setCardPhoto: setCardPhoto,
    removeCardPhoto: removeCardPhoto,
    getCustomProjects: getCustomProjects,
    addCustomProject: addCustomProject,
    removeCustomProject: removeCustomProject,
    getCustomHackathons: getCustomHackathons,
    addCustomHackathon: addCustomHackathon,
    removeCustomHackathon: removeCustomHackathon
  };
})();
