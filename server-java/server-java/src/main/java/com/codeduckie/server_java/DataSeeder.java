package com.codeduckie.server_java;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TutorialRepository repo;

    public DataSeeder(TutorialRepository repo) {
        this.repo = repo;
    }

    private Tutorial.Chapter makeChapter(String title, String content, String code) {
        Tutorial.Chapter c = new Tutorial.Chapter();
        c.setTitle(title);
        c.setContent(content);
        c.setCode(code);
        return c;
    }

    private Tutorial makeTutorial(String title, String category, String description, List<Tutorial.Chapter> chapters) {
        Tutorial t = new Tutorial();
        t.setId(title.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", ""));
        t.setTitle(title);
        t.setCategory(category);
        t.setDescription(description);
        t.setChapters(chapters);
        return t;
    }

    @Override
    public void run(String... args) {
        List<Tutorial> seedList = List.of(
            makeTutorial(
                "Java Fundamentals & JVM Architecture",
                "Java",
                "Master Java syntax, JDK vs JRE vs JVM, data types, control flow, loops, and memory layout (Heap, Stack, Metaspace).",
                List.of(
                    makeChapter(
                        "1. JDK vs JRE vs JVM",
                        "JDK is the development kit used to compile Java code (.java -> .class). JRE provides the runtime libraries, while the JVM executes bytecode on any OS.",
                        "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, CodeDuckie!\");\n    }\n}"
                    ),
                    makeChapter(
                        "2. Memory Areas: Stack vs Heap",
                        "Method frames and local primitives live on the Stack. Objects created with 'new' live on the Heap and are cleaned up by Garbage Collection.",
                        "public class MemoryDemo {\n    public static void main(String[] args) {\n        int count = 10; // Stack\n        String name = new String(\"Java\"); // Object in Heap, ref in Stack\n        System.out.println(name + \" count: \" + count);\n    }\n}"
                    ),
                    makeChapter(
                        "3. Scanner Input & Conditionals",
                        "Use Scanner to read console input, combine it with if-else or switch-case branching, and close the Scanner when finished.",
                        "import java.util.Scanner;\n\npublic class GradeCheck {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print(\"Enter score (0-100): \");\n        int score = sc.nextInt();\n\n        if (score >= 75) System.out.println(\"Distinction\");\n        else if (score >= 40) System.out.println(\"Pass\");\n        else System.out.println(\"Retry\");\n\n        sc.close();\n    }\n}"
                    ),
                    makeChapter(
                        "4. Nested Loops & Pattern Printing",
                        "Nested for-loops are ideal for 2D grids and pattern logic. The outer loop controls rows, and the inner loop controls columns.",
                        "public class HollowRect {\n    public static void main(String[] args) {\n        int rows = 4, cols = 5;\n        for (int i = 1; i <= rows; i++) {\n            for (int j = 1; j <= cols; j++) {\n                boolean border = (i == 1 || i == rows || j == 1 || j == cols);\n                System.out.print(border ? \"* \" : \"  \");\n            }\n            System.out.println();\n        }\n    }\n}"
                    )
                )
            ),
            makeTutorial(
                "Object-Oriented Programming in Java",
                "Java",
                "Deep dive into classes, objects, constructors, encapsulation, inheritance, interfaces, abstract classes, and polymorphism.",
                List.of(
                    makeChapter(
                        "1. Classes, Objects & Constructors",
                        "A class is a blueprint defining fields and behavior. Constructors initialize a new object's state using the 'this' keyword.",
                        "class Student {\n    String name;\n    int semester;\n\n    Student(String name, int semester) {\n        this.name = name;\n        this.semester = semester;\n    }\n\n    void intro() {\n        System.out.println(name + \" - Sem \" + semester);\n    }\n}\n\npublic class Demo {\n    public static void main(String[] args) {\n        Student s = new Student(\"Bharvi\", 8);\n        s.intro();\n    }\n}"
                    ),
                    makeChapter(
                        "2. Encapsulation with Getters & Setters",
                        "Keep fields private and expose controlled public getters/setters so you can validate data before updating object state.",
                        "class BankAccount {\n    private double balance;\n\n    public void deposit(double amount) {\n        if (amount > 0) this.balance += amount;\n    }\n\n    public double getBalance() {\n        return balance;\n    }\n}"
                    ),
                    makeChapter(
                        "3. Inheritance & Abstract Classes",
                        "Abstract classes share common code while forcing subclasses to implement abstract methods. Use 'super' to call parent constructors.",
                        "abstract class Shape {\n    abstract double area();\n}\n\nclass Circle extends Shape {\n    double r;\n    Circle(double r) { this.r = r; }\n\n    @Override\n    double area() { return Math.PI * r * r; }\n}"
                    ),
                    makeChapter(
                        "4. Polymorphism: Overloading vs Overriding",
                        "Method overloading resolves at compile time (same name, different parameters). Method overriding resolves at runtime via dynamic dispatch.",
                        "class Animal { void sound() { System.out.println(\"...\"); } }\nclass Dog extends Animal {\n    @Override void sound() { System.out.println(\"Bark\"); }\n}\n\npublic class PolyDemo {\n    public static void main(String[] args) {\n        Animal a = new Dog(); // runtime polymorphism\n        a.sound(); // prints Bark\n    }\n}"
                    )
                )
            ),
            makeTutorial(
                "Java Strings & StringBuilder",
                "Java",
                "Learn the difference between immutable String, mutable StringBuilder, and thread-safe StringBuffer with practical string-reversal examples.",
                List.of(
                    makeChapter(
                        "1. Immutability & String Pool",
                        "Java Strings are immutable. Literals are cached in the String Pool, so prefer .equals() over == when comparing content.",
                        "String a = \"CodeDuckie\";\nString b = new String(\"CodeDuckie\");\nSystem.out.println(a == b);       // false (different references)\nSystem.out.println(a.equals(b));  // true (same text)"
                    ),
                    makeChapter(
                        "2. Common String Methods",
                        "Use trim(), toLowerCase(), contains(), substring(), and split() to clean and parse text safely.",
                        "String raw = \"  Java,Spring,MongoDB  \";\nString[] tags = raw.trim().split(\",\");\nfor (String tag : tags) {\n    System.out.println(tag.toUpperCase());\n}"
                    ),
                    makeChapter(
                        "3. Reversing In-Place with StringBuilder",
                        "StringBuilder mutates characters in place without creating extra String objects on every loop iteration.",
                        "public class ReverseDemo {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder(\"codeduckie\");\n        for (int i = 0; i < sb.length() / 2; i++) {\n            int back = sb.length() - 1 - i;\n            char frontChar = sb.charAt(i);\n            sb.setCharAt(i, sb.charAt(back));\n            sb.setCharAt(back, frontChar);\n        }\n        System.out.println(sb.toString()); // eikcudedoc\n    }\n}"
                    ),
                    makeChapter(
                        "4. StringBuilder vs StringBuffer",
                        "Both are mutable, but StringBuilder is unsynchronized and faster for single-threaded code. StringBuffer is synchronized and thread-safe.",
                        "StringBuilder fast = new StringBuilder(\"Hi\");\nfast.append(\" there!\").insert(2, \",\");\nSystem.out.println(fast); // Hi, there!\n\nStringBuffer safe = new StringBuffer(\"Thread\");\nsafe.append(\"Safe\");\nSystem.out.println(safe);"
                    )
                )
            ),
            makeTutorial(
                "Spring Boot REST API Crash Course",
                "Backend",
                "Build production-ready REST APIs with @RestController, Spring Data MongoDB, CORS configuration, and clean layered architecture.",
                List.of(
                    
                    makeChapter(
                        "2. Connecting MongoDB Repository",
                        "Extend MongoRepository<Tutorial, String> to inherit findAll, findById, save, and deleteById without writing boilerplate queries.",
                        "import org.springframework.data.mongodb.repository.MongoRepository;\n\npublic interface TutorialRepository extends MongoRepository<Tutorial, String> {\n}"
                    ),
                    makeChapter(
                        "3. Handling POST & PUT with ResponseEntity",
                        "Use @RequestBody to map incoming JSON to a Java model and return explicit HTTP status codes like 201 Created or 404 Not Found.",
                        "@PostMapping\npublic ResponseEntity<Tutorial> create(@RequestBody Tutorial t) {\n    if (t.getTitle() == null || t.getTitle().isBlank()) {\n        return ResponseEntity.badRequest().build();\n    }\n    return ResponseEntity.status(201).body(repo.save(t));\n}"
                    ),
                    makeChapter(
                        "4. Running Seeders with CommandLineRunner",
                        "Implement CommandLineRunner on a @Component class to run startup logic like seeding MongoDB right after Spring Boot initializes.",
                        "@Component\npublic class StartupCheck implements CommandLineRunner {\n    @Override\n    public void run(String... args) {\n        System.out.println(\"Backend ready on port 8000!\");\n    }\n}"
                    )
                )
            ),
            makeTutorial(
                "JWT Authentication & BCrypt Security",
                "Backend",
                "Implement stateless authentication using JSON Web Tokens (JJWT), BCrypt password hashing, and Authorization Bearer headers.",
                List.of(
                    makeChapter(
                        "1. Hashing Passwords with BCrypt",
                        "Never store plain-text passwords. Hash them with BCrypt before saving to MongoDB and verify login attempts with matches().",
                        "BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();\nString hash = encoder.encode(\"secret123\");\nboolean ok = encoder.matches(\"secret123\", hash);\nSystem.out.println(\"Match: \" + ok);"
                    ),
                    makeChapter(
                        "2. Structure of a JWT",
                        "A JWT has three Base64Url parts separated by dots: Header (algorithm), Payload (claims like sub/exp), and Signature (verified with a secret key).",
                        "// Format: header.payload.signature\n// Payload example:\n{\n  \"sub\": \"user@example.com\",\n  \"role\": \"STUDENT\",\n  \"exp\": 1735450000\n}"
                    ),
                    makeChapter(
                        "3. Sending Bearer Tokens from Frontend",
                        "Attach the saved JWT inside the Authorization HTTP header on protected POST, PUT, and DELETE fetch calls.",
                        "const token = localStorage.getItem(\"token\");\nfetch(\"http://localhost:8000/api/tutorials\", {\n    method: \"POST\",\n    headers: {\n        \"Content-Type\": \"application/json\",\n        \"Authorization\": `Bearer ${token}`\n    },\n    body: JSON.stringify({ title: \"New Lesson\", category: \"Java\" })\n});"
                    ),
                    makeChapter(
                        "4. Handling 401 Unauthorized Responses",
                        "When a token is missing or expired, return 401 Unauthorized from the server and prompt the user to sign in again on the client.",
                        "if (res.status === 401) {\n    localStorage.removeItem(\"token\");\n    alert(\"Session expired. Please log in again.\");\n}"
                    )
                )
            ),
            makeTutorial(
                "MongoDB Basics & Compass Guide",
                "Database",
                "Understand documents, collections, CRUD operations, indexing, and how to inspect and query your database with MongoDB Compass.",
                List.of(
                    makeChapter(
                        "1. Documents & Collections",
                        "MongoDB stores records as flexible JSON-like BSON documents inside collections instead of rigid SQL tables.",
                        "{\n  \"id\": \"mongodb-basics\",\n  \"title\": \"MongoDB Basics\",\n  \"category\": \"Database\",\n  \"chapters\": []\n}"
                    ),
                    makeChapter(
                        "2. Essential mongosh Commands",
                        "Use mongosh in your terminal to switch databases, inspect records, count documents, and format output cleanly.",
                        "use codeduckie\ndb.tutorials.countDocuments()\ndb.tutorials.find({ category: \"Java\" }).pretty()"
                    ),
                    makeChapter(
                        "3. Managing Indexes & Duplicate Keys",
                        "Unique indexes reject duplicate values—including duplicate null values. Drop stale indexes if your schema changes.",
                        "use codeduckie\ndb.tutorials.getIndexes()\ndb.tutorials.dropIndex(\"id_1\")"
                    ),
                    makeChapter(
                        "4. Updating & Deleting Documents",
                        "Use $set in updateOne to modify specific fields without overwriting the entire document.",
                        "db.tutorials.updateOne(\n  { id: \"mongodb-basics\" },\n  { $set: { category: \"Database\" } }\n)"
                    )
                )
            ),
            makeTutorial(
                "Modern HTML5 & Semantic Markup",
                "Web Development",
                "Structure accessible, SEO-friendly web pages using semantic tags, forms, tables, media elements, and proper viewport meta tags.",
                List.of(
                    makeChapter(
                        "1. Semantic Page Layout",
                        "Use header, nav, main, article, aside, and footer so screen readers and search engines understand your page structure.",
                        "<header>\n  <nav>CodeDuckie</nav>\n</header>\n<main>\n  <article>\n    <h1>Lesson Title</h1>\n    <p>Lesson content goes here.</p>\n  </article>\n</main>\n<footer>Built with CodeDuckie</footer>"
                    ),
                    makeChapter(
                        "2. Mobile Viewport Setup",
                        "Include the viewport meta tag inside <head> so responsive CSS media queries scale accurately on phones.",
                        "<meta charset=\"UTF-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />"
                    ),
                    makeChapter(
                        "3. Accessible Forms & Labels",
                        "Pair every input with a <label for=\"...\"> and use appropriate types like email, password, and required for built-in validation.",
                        "<form>\n  <label for=\"email\">Email</label>\n  <input id=\"email\" type=\"email\" required placeholder=\"you@example.com\" />\n  <button type=\"submit\">Save</button>\n</form>"
                    ),
                    makeChapter(
                        "4. Code Blocks with <pre> and <code>",
                        "Wrap multi-line snippets in <pre><code> so indentation and line breaks are preserved cleanly.",
                        "<pre><code>function greet(name) {\n  return `Hello, ${name}!`;\n}</code></pre>"
                    )
                )
            ),
            makeTutorial(
                "Responsive CSS Flexbox & Grid",
                "Web Development",
                "Design fluid layouts that adapt cleanly across desktop, tablet, and mobile screens using Grid, Flexbox, and media queries.",
                List.of(
                    makeChapter(
                        "1. Auto-Fit Card Grid",
                        "Combine repeat(auto-fit, minmax(...)) so tutorial cards wrap smoothly across screen widths without hardcoded column counts.",
                        ".grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 1.25rem;\n}"
                    ),
                    makeChapter(
                        "2. Aligning Navbars with Flexbox",
                        "Use display: flex with justify-content: space-between and align-items: center for clean header bars.",
                        ".navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 0.75rem;\n}"
                    ),
                    makeChapter(
                        "3. Mobile Media Queries",
                        "Adjust padding, font sizes, and flex direction inside @media (max-width: 768px) to prevent horizontal overflow.",
                        "@media (max-width: 768px) {\n  .layout { flex-direction: column; }\n  .subnav { overflow-x: auto; white-space: nowrap; }\n}"
                    ),
                    makeChapter(
                        "4. CSS Variables for Theming",
                        "Define colors once in :root so switching between light and dark modes only requires toggling one class.",
                        ":root {\n  --bg: #0f172a;\n  --text: #f8fafc;\n  --accent: #facc15;\n}\nbody { background: var(--bg); color: var(--text); }"
                    )
                )
            ),
            makeTutorial(
                "JavaScript ES6+ Essentials",
                "Web Development",
                "Master let/const, arrow functions, destructuring, Promises, async/await, Fetch API, and array methods (map, filter, reduce).",
                List.of(
                    makeChapter(
                        "1. Optional Chaining (?.) & Fallbacks",
                        "Use ?. and || to safely read nested properties or array lengths without crashing when data is null or undefined.",
                        "const tut = { title: \"JS\", chapters: null };\nconst count = tut.chapters?.length || 0;\nconsole.log(`${tut.title}: ${count} chapters`);"
                    ),
                    makeChapter(
                        "2. Array Methods: map, filter, reduce",
                        "Transform and filter arrays cleanly without mutating the original list.",
                        "const nums = [1, 2, 3, 4, 5];\nconst evens = nums.filter(n => n % 2 === 0);\nconst doubled = evens.map(n => n * 2);\nconst sum = doubled.reduce((acc, n) => acc + n, 0);\nconsole.log({ evens, doubled, sum }); // [2,4], [4,8], 12"
                    ),
                    makeChapter(
                        "3. Async / Await with Fetch",
                        "Wrap fetch() calls inside try/catch blocks and check res.ok before parsing JSON.",
                        "async function loadTutorials() {\n  try {\n    const res = await fetch(\"http://localhost:8000/api/tutorials\");\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    const data = await res.json();\n    console.log(\"Loaded:\", data.length);\n  } catch (err) {\n    console.error(\"Fetch failed:\", err);\n  }\n}"
                    ),
                    makeChapter(
                        "4. Destructuring & Spread Operator",
                        "Unpack object fields in one line and clone/merge objects cleanly using the ... spread syntax.",
                        "const user = { name: \"Bharvi\", role: \"Intern\" };\nconst { name, role } = user;\nconst updated = { ...user, stack: \"Java + Spring Boot\" };\nconsole.log(name, role, updated);"
                    )
                )
            ),
            makeTutorial(
                "C Programming & Pointers",
                "C / DSA",
                "Explore memory addresses, pass-by-value vs pass-by-reference, pointers, arrays, strings, enums, and switch-case logic in C.",
                List.of(
                    makeChapter(
                        "1. Addresses & Pointers",
                        "Use & to get a variable's memory address and * to dereference a pointer to read or modify the value at that address.",
                        "#include <stdio.h>\n\nint main() {\n    int x = 42;\n    int *ptr = &x;\n    printf(\"Value: %d, Address: %p\\n\", *ptr, (void*)ptr);\n    return 0;\n}"
                    ),
                    makeChapter(
                        "2. Swapping via Pass-by-Reference",
                        "Passing pointers to a function lets it modify the caller's original variables directly.",
                        "#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 5, y = 10;\n    swap(&x, &y);\n    printf(\"x=%d, y=%d\\n\", x, y); // x=10, y=5\n    return 0;\n}"
                    ),
                    makeChapter(
                        "3. Enums & Switch-Case Logic",
                        "Combine enum constants with switch statements for readable menu and state logic. Always include break to prevent fall-through.",
                        "#include <stdio.h>\n\nenum Status { IDLE, RUNNING, DONE };\n\nint main() {\n    enum Status s = RUNNING;\n    switch (s) {\n        case IDLE: printf(\"Idle\\n\"); break;\n        case RUNNING: printf(\"Running...\\n\"); break;\n        case DONE: printf(\"Done!\\n\"); break;\n    }\n    return 0;\n}"
                    ),
                    makeChapter(
                        "4. Arrays & Pointer Arithmetic",
                        "An array name decays to a pointer to its first element, so *(arr + i) is equivalent to arr[i].",
                        "#include <stdio.h>\n\nint main() {\n    int arr[] = {10, 20, 30};\n    for (int i = 0; i < 3; i++) {\n        printf(\"%d \", *(arr + i));\n    }\n    return 0;\n}"
                    )
                )
            ),
            makeTutorial(
                "Postman API Testing Guide",
                "Tools",
                "Test GET, POST, PUT, and DELETE endpoints, inspect HTTP status codes, manage Bearer tokens, and debug JSON payloads.",
                List.of(
                    makeChapter(
                        "1. Testing Public GET Routes",
                        "Send a GET request and verify the response status is 200 OK and the JSON body contains your expected fields.",
                        "GET http://localhost:8000/api/tutorials\nAccept: application/json"
                    ),
                    makeChapter(
                        "2. Sending JSON Bodies with POST",
                        "Select Body -> raw -> JSON in Postman (not Params) so Spring Boot's @RequestBody can deserialize your payload.",
                        "POST http://localhost:8000/api/tutorials\nContent-Type: application/json\n\n{\n  \"id\": \"sample-post\",\n  \"title\": \"Sample Post\",\n  \"category\": \"Backend\",\n  \"description\": \"Created from Postman\"\n}"
                    ),
                    makeChapter(
                        "3. Testing Protected Routes with Bearer Tokens",
                        "Open Authorization -> Type: Bearer Token, paste the JWT from your login endpoint, and send your protected request.",
                        "POST http://localhost:8000/api/tutorials\nAuthorization: Bearer <your-jwt-token>"
                    ),
                    makeChapter(
                        "4. Quick Status Code Cheat Sheet",
                        "Knowing the HTTP status code tells you immediately whether the issue is client-side, auth, or server-side.",
                        "200 OK               -> Request succeeded\n201 Created          -> New resource saved\n400 Bad Request      -> Missing/invalid field\n401 Unauthorized     -> Missing/invalid token\n404 Not Found        -> Wrong URL or ID\n500 Server Error     -> Exception in backend code"
                    )
                )
            ),
            makeTutorial(
                "Git & GitHub Workflow",
                "Tools",
                "Learn daily version control commands: git status, add, commit, push, branching, and writing clean project README documentation.",
                List.of(
                    makeChapter(
                        "1. Daily Save Workflow",
                        "Check modified files, stage them, commit with a clear present-tense message, and push to your remote branch.",
                        "git status\ngit add .\ngit commit -m \"Expand tutorials to 4 chapters each\"\ngit push origin main"
                    ),
                    makeChapter(
                        "2. Feature Branching",
                        "Create a separate branch for new features or refactors so your main branch stays stable.",
                        "git checkout -b feat/expand-chapters\n# make your edits and commit\ngit push -u origin feat/expand-chapters"
                    ),
                    makeChapter(
                        "3. Ignoring Build & Secret Files",
                        "Add build artifacts and local secrets to .gitignore so you never commit target/, node_modules/, or .env files.",
                        "target/\nnode_modules/\n.env\n.vscode/"
                    ),
                    makeChapter(
                        "4. Writing Clean Commit History",
                        "Use short prefixes like feat:, fix:, docs:, or refactor: so anyone reading git log immediately understands the change.",
                        "git log --oneline -n 5\n\n# Good examples:\n# feat: add 48 seeded chapters\n# fix: backfill slug id on seeded tutorials\n# docs: update README setup steps"
                    )
                )
            )
        );

        int added = 0;
        int updated = 0;
        List<Tutorial> existingAll = repo.findAll();

        for (Tutorial item : seedList) {
            Tutorial existing = existingAll.stream()
                    .filter(t -> t.getTitle() != null && t.getTitle().equalsIgnoreCase(item.getTitle()))
                    .findFirst()
                    .orElse(null);

            boolean changed = false;
            if (existing == null) {
                repo.save(item);
                added++;
            } else {
                if (existing.getId() == null || existing.getId().isBlank()) {
                    existing.setId(item.getId());
                    changed = true;
                }
                if (existing.getChapters() == null || existing.getChapters().size() < item.getChapters().size()) {
                    existing.setChapters(item.getChapters());
                    changed = true;
                }
                if (changed) {
                    repo.save(existing);
                    updated++;
                }
            }
        }

        if (added > 0 || updated > 0) {
            System.out.println("Seeded " + added + " new tutorials, upgraded " + updated + " with expanded chapters.");
        }
    }
}