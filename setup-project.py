import os

# Base path for the project
project_root = "citizen-portal"

# Folder structure
structure = {
    "src": {
        "components": {
            "Auth": ["Login.jsx", "Register.jsx"],
            "Common": ["Navbar.jsx", "ProtectedRoute.jsx"]
        },
        "pages": ["ReportIssue.jsx", "Dashboard.jsx", "TrackIssue.jsx"],
        "services": ["api.js", "auth.js"],
        "utils": [],
        "": ["App.js", "index.js"]
    },
    "public": []
}

def create_structure(base_path, tree):
    for name, content in tree.items():
        current_path = os.path.join(base_path, name)
        os.makedirs(current_path, exist_ok=True)
        if isinstance(content, dict):
            create_structure(current_path, content)
        elif isinstance(content, list):
            for file in content:
                file_path = os.path.join(base_path, name, file)
                with open(file_path, "w") as f:
                    f.write("// " + file)

# Create project directory and structure
os.makedirs(project_root, exist_ok=True)
create_structure(project_root, structure)

print(f"✅ React + TailwindCSS folder structure created under '{project_root}'")
