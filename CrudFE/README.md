# Student CRUD Frontend (VS Code)

Static HTML/CSS/JS frontend for the Spring Boot Student CRUD backend.
Open this `CrudFE` folder in VS Code and run it with **Live Server**.

## Run

1. Start the backend first (set your MySQL credentials):

   ```powershell
   cd ..\CRUDwithOpenCode
   $env:DB_USERNAME = "root"
   $env:DB_PASSWORD = "your-mysql-password"
   .\mvnw.cmd spring-boot:run
   ```

   The backend runs at `http://localhost:8085` and allows local Live Server
   origins (any `localhost`/`127.0.0.1` port) via `@CrossOrigin`.

2. In VS Code, open this `CrudFE` folder (`File > Open Folder...`).

3. Right-click `index.html` → **Open with Live Server**
   (install the "Live Server" extension by Ritwick Dey if prompted).
   The page opens at `http://127.0.0.1:5500/`.

## API

`js/app.js` calls the backend at `http://localhost:8085/students`:

| Action | Request |
|---|---|
| List | `GET /students` |
| Create | `POST /students` |
| Read one | `GET /students/{id}` |
| Update | `PUT /students/{id}` |
| Delete | `DELETE /students/{id}` |

If your backend runs on a different port/host, change the `API` constant
at the top of `js/app.js`.
