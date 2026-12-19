---
index: "06"
name: "Homespace"
repo: "octadecimal/homespace"
defaultBranch: "develop"
category: "Games & Math"
categorySlug: "games-math"
status: "archive prototype"
year: "2017"
tagline: "Three-tier Unity C# space-game client, ASP.NET Core API, and shared domain models."
homeTagline: "Three-tier Unity C# client, ASP.NET Core API & shared models."
summary: "A 2017 space-game architecture prototype spanning 76 first-party C# files across a Unity client, an ASP.NET Core backend using Repository/UnitOfWork and Entity Framework Core persistence, and a shared contract library for mining, crafting, exploration, and remote-task tracking."
homeSummary: "2017 Unity/C# architecture showcase spanning 76 C# files across a Unity client, ASP.NET Core Repository/UnitOfWork API, and shared domain models."
peekCaption: "Vector schematic — Homespace.Client → Homespace.Server → Homespace.Shared"
primaryLanguage: "C#"
languageColor: "#7355dd"
languages:
  - name: "C#"
    percent: 100
    color: "#7355dd"
stack:
  - "C#"
  - "Unity 2017"
  - "ASP.NET Core"
  - "EF Core"
  - "Repository / UoW"
homeStack:
  - "C#"
  - "Unity"
  - "ASP.NET Core"
  - "EF Core"
highlights:
  - "76 first-party C# files cleanly partitioned into Homespace.Client, Homespace.Server, and Homespace.Shared"
  - "Unity client featuring refresh transport, client-side action queueing, remote-task tracking, and squad-slot UI"
  - "ASP.NET Core server modeling timed exploration, mining, recipe-based crafting, and Repository/UnitOfWork persistence"
layers:
  - name: "Homespace.Client"
    detail: "Unity C# action queue, remote-task tracker, refresh transport & squad UI"
  - name: "Homespace.Server"
    detail: "ASP.NET Core endpoints, Repository/UnitOfWork & EF Core persistence"
  - name: "Homespace.Shared"
    detail: "Shared C# requests, results, game entities & crafting recipe models"
media: []
githubUrl: "https://github.com/octadecimal/homespace"
accentHex: "#7355dd"
---
