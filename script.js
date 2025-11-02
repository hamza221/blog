import { marked } from "marked";

//const { Marked } = require("marked");

const linksElement = document.getElementById("links");

if (window.location.pathname !== "/") {
  // get filename from pathname
  const pathParts = window.location.pathname.split("/");
  const filename = pathParts[pathParts.length - 1];
  console.log("Filename:", filename);
}

const postsContext = import.meta.glob("./posts/**/*.md", { eager: true, as: "raw" });

function buildTree(paths) {
  const root = { parent: "posts", children: [] };

  for (const path of paths) {
    const parts = path.replace(/^\.\/posts\//, "").split("/");
    console.log("Parts:", parts);
    let current = root;
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1 && part.endsWith(".md");
      
      if (isFile) {
        if (!current.files) current.files = [];
        current.files.push(part);
      } else {
        let child = current.children.find((c) => c.parent === part);
        if (!child) {
          child = { parent: part, children: [] };
          current.children.push(child);
        }
        current = child;
      }
    }
  }
  
  return root;
}

const handleRouteChange = () => {
  const pathname = window.location.pathname.slice(0, -2)
  if (pathname.toLowerCase().endsWith(".md")) {
    const content = document.getElementById("right-pane");
    if (!content) return;

    fetch(pathname, { cache: "no-cache" })
      .then((res) => {
        console.log("Fetch response:", res);
        if (!res.ok) throw new Error(`Failed to load ${pathname}: ${res.status}`);
        return res.text();
      })
      .then((md) => {
        console.log(md)
        content.innerHTML = marked.parse(md);
      })
      .catch((err) => {
        console.error("Error loading markdown content:", err);
        content.textContent = "Post not found.";
        history.replaceState(null, "", "/");
      });
  } else {
    history.replaceState(null, "", "/");
  }
};

const tree = buildTree(Object.keys(postsContext));
console.log("Tree:", tree);
function renderTree(node, el, basePath = "./posts", depth = 0) {
    let details = null;
    if( basePath !== "./posts") {
      details = document.createElement("details");
      const summary = document.createElement("summary");
      details.appendChild(summary);
      summary.textContent = node.parent;
      console.log("Rendering node:", el);
      el.appendChild(details)
    }
    const ul = document.createElement("ul");
    if (node.files) {
      for (const file of node.files) {
          const li = document.createElement("li");
          li.style.marginLeft = `${depth * 10}px`;
          const a = document.createElement("a");
          const filePath = `${basePath}/${file}`;
          a.href = filePath;
          a.textContent = file.replace(/\.md$/, "");
          a.onclick = (e) => {
            e.preventDefault();
            history.pushState(null, "", '/');
            history.pushState(null, "", filePath+'..');
            handleRouteChange();
          };
          li.appendChild(a);
          ul.appendChild(li);
      }
    } 
    if(details) {
      details.appendChild(ul);
    } else {
      console.log("Appending to el:", el);
      el.appendChild(ul);
    }

    for (const child of node.children) {
      renderTree(child, ul, `${basePath}/${child.parent}`, depth + 1);
    }
}
renderTree(tree, linksElement);
window.addEventListener("popstate", handleRouteChange);
handleRouteChange()
