# 🐋 Docker Complete Developer Notes

> A practical, developer-focused Docker guide covering containers, images, Dockerfiles, networking, Compose, volumes, registries, debugging, security, deployment, and production practices.

---

## 📚 Table of Contents

1. [What is Docker?](#-what-is-docker)
2. [Why Docker Exists](#-why-docker-exists)
3. [Containers](#-what-is-a-container)
4. [Images](#-what-is-a-docker-image)
5. [Container vs Image](#-container-vs-image)
6. [Docker vs Virtual Machines](#-docker-vs-virtual-machines)
7. [Docker Architecture](#-docker-architecture)
8. [Installing Docker](#-docker-installation)
9. [Docker Hub and Registries](#-docker-hub-and-registries)
10. [Image Names, Versions and Tags](#-image-names-versions-and-tags)
11. [Docker Command Basics](#-docker-command-basics)
12. [Container Lifecycle](#-container-lifecycle)
13. [Running Containers](#-running-containers)
14. [Ports](#-container-port-vs-host-port)
15. [Environment Variables](#-environment-variables)
16. [Inspecting Containers](#-inspecting-containers)
17. [Logs and Debugging](#-logs-and-debugging)
18. [Executing Commands Inside Containers](#-executing-commands-inside-containers)
19. [Docker Networking](#-docker-networking)
20. [Volumes and Persistent Data](#-docker-volumes)
21. [Dockerfile](#-dockerfile)
22. [Building Images](#-building-docker-images)
23. [Image Layers and Build Cache](#-image-layers-and-build-cache)
24. [Multi-Stage Builds](#-multi-stage-builds)
25. [`.dockerignore`](#-dockerignore)
26. [Docker Compose](#-docker-compose)
27. [Node.js + MongoDB Project Demo](#-nodejs--mongodb-project-demo)
28. [PostgreSQL Example](#-postgresql-example)
29. [MongoDB Example](#-mongodb-example)
30. [Redis Example](#-redis-example)
31. [Private Registries](#-private-registries)
32. [Amazon ECR](#-amazon-ecr)
33. [Container Deployment](#-deploying-a-containerized-application)
34. [Health Checks](#-health-checks)
35. [Resource Limits](#-resource-limits)
36. [Security](#-docker-security)
37. [Development Best Practices](#-development-best-practices)
38. [Production Best Practices](#-production-best-practices)
39. [Troubleshooting](#-docker-troubleshooting)
40. [Docker Swarm](#-docker-swarm)
41. [Useful CLI Cheat Sheet](#-docker-cli-cheat-sheet)
42. [Interview Questions](#-docker-interview-questions)
43. [Learning Roadmap](#-docker-learning-roadmap)
44. [Official References](#-official-references)

---

# 🐋 What is Docker?

Docker is a platform for building, packaging, distributing and running applications using **containers**.

The core idea is:

```text
Application
    +
Dependencies
    +
Runtime
    +
Configuration
    ↓
Docker Image
    ↓
Docker Container
    ↓
Runs consistently across environments
```

Instead of installing a runtime, libraries, system packages and application dependencies manually on every machine, you package the application into an image and run that image as a container.

### 🎯 The main problem Docker solves

Without containers:

```text
Developer Laptop
    ├── Node 20
    ├── MongoDB 7
    ├── npm package version A
    └── Linux/Windows differences

          ↓

Test Server
    ├── Node 18
    ├── MongoDB 6
    ├── npm package version B
    └── Different OS configuration

          ↓

Production
    ├── Node 20
    ├── MongoDB 7
    ├── Different environment variables
    └── Different system libraries

Result:
"It works on my machine!" 😭
```

With Docker:

```text
                    Docker Image
                         │
          ┌──────────────┼──────────────┐
          ↓              ↓              ↓
      Developer        Testing       Production
      Container        Container      Container

      Same image → same application environment
```

---

# 📦 What is a Container?

A **container** is an isolated running instance of a Docker image.

A useful mental model:

```text
Image  = Blueprint 📐
Container = Running instance 🏃
```

Example:

```bash
docker pull nginx
docker run -d --name web nginx
```

Here:

```text
nginx image
     ↓
docker run
     ↓
nginx container
```

A container contains the process, filesystem view, environment variables, network configuration and other runtime settings needed to run the application.

## ✅ Problems containers solve

### 1. 📦 Packaging

Application + dependencies can be packaged together.

### 2. 🚚 Portability

Build once and run the same image in development, CI and production.

### 3. ⚡ Fast startup

Containers generally start much faster than full virtual machines because they do not boot a complete guest operating system.

### 4. 🧩 Isolation

Processes and filesystem/network resources can be isolated from other containers.

### 5. 🔁 Reproducibility

The image provides a repeatable software artifact.

### 6. 🚀 CI/CD

The same container image can move through:

```text
Code
 ↓
Build
 ↓
Test
 ↓
Image
 ↓
Registry
 ↓
Deployment
```

---

# 🖼️ What is a Docker Image?

A Docker image is a **read-only, versioned template** used to create containers.

Example:

```bash
docker pull redis:7
```

You now have the `redis` image with tag `7`.

Run it:

```bash
docker run -d --name my-redis redis:7
```

The container is created from the image.

## 🧱 Images are layered

Conceptually:

```text
┌──────────────────────────────┐
│ Application files            │
├──────────────────────────────┤
│ npm install / dependencies   │
├──────────────────────────────┤
│ Runtime / system packages    │
├──────────────────────────────┤
│ Base image                   │
└──────────────────────────────┘
```

Each Dockerfile instruction can contribute a layer.

Layers are important for:

- caching
- faster builds
- image reuse
- smaller transfers
- storage efficiency

---

# 🔄 Container vs Image

| Image | Container |
|---|---|
| Blueprint | Running instance |
| Read-only template | Writable runtime layer |
| Stored locally/registry | Created from an image |
| Can create many containers | Represents one container instance |
| Has tags/digests | Has container ID/name |
| `docker images` | `docker ps` |

Example:

```bash
docker pull nginx:alpine

docker run -d --name web1 nginx:alpine
docker run -d --name web2 nginx:alpine
```

One image:

```text
nginx:alpine
     │
 ┌───┴───┐
 ↓       ↓
web1    web2
```

---

# 🆚 Docker vs Virtual Machines

## Virtual Machine

```text
Physical Host
────────────────────────────
Host OS
Hypervisor
────────────────────────────
VM 1
  Guest OS
  App

VM 2
  Guest OS
  App

VM 3
  Guest OS
  App
```

Each VM generally includes a complete guest operating system.

## Docker Container

```text
Physical Host
────────────────────────────
Host OS
Docker Engine
────────────────────────────
Container 1 → App
Container 2 → App
Container 3 → App
```

Containers typically share the host kernel, while VMs virtualize hardware and run guest operating systems.

## Comparison

| Feature | Container | VM |
|---|---|---|
| Startup | Usually very fast | Usually slower |
| Size | Usually smaller | Usually larger |
| OS | Shares host kernel | Guest OS |
| Isolation | Process-level isolation | Stronger machine-level isolation |
| Resource use | Usually lower | Usually higher |
| Portability | Excellent | Good |
| Best for | Apps/services | Full OS isolation |

### ⚠️ Important

Containers are **not simply lightweight VMs**.

A container is an isolated process environment, not a complete virtual computer.

---

# 🏗️ Docker Architecture

The basic architecture is:

```text
Developer
   │
   │ Docker CLI
   ↓
Docker Engine
   │
   ├── Images
   ├── Containers
   ├── Networks
   ├── Volumes
   └── Build system
```

Typical workflow:

```text
Dockerfile
    ↓
docker build
    ↓
Docker Image
    ↓
docker push
    ↓
Container Registry
    ↓
docker pull
    ↓
Docker Host
    ↓
docker run
    ↓
Container
```

## Important Docker components

### Docker CLI

The command-line interface:

```bash
docker ps
docker build
docker run
docker logs
```

### Docker Engine

The runtime that manages containers, images, networks and volumes.

### Docker Desktop

A desktop application that packages Docker functionality for local development on supported desktop operating systems.

### Docker Registry

Stores images.

Examples:

- Docker Hub
- Amazon ECR
- Google Artifact Registry
- Azure Container Registry
- GitHub Container Registry
- GitLab Container Registry

---

# 💻 Docker Installation

For local development, install Docker Desktop on Windows or macOS, or Docker Engine on supported Linux systems.

Verify installation:

```bash
docker --version
```

```bash
docker version
```

```bash
docker info
```

Test:

```bash
docker run hello-world
```

Expected idea:

```text
Docker client
   ↓
Docker Engine
   ↓
hello-world image
   ↓
temporary container
```

## Windows

Docker Desktop commonly uses WSL 2 or another supported virtualization backend.

Useful checks:

```powershell
docker version
docker info
wsl --status
```

---

# 🌍 Docker Hub and Registries

A **registry** stores Docker images.

Docker Hub is a public registry and a common default location for publicly available images.

Example:

```bash
docker pull nginx
```

This usually resolves to an image hosted on Docker Hub.

Private registries are used for company-owned images.

Examples:

```text
AWS ECR
Azure Container Registry
Google Artifact Registry
GitHub Container Registry
Private Docker Registry
```

---

# 🏷️ Image Names, Versions and Tags

General image syntax:

```text
registry/namespace/repository:tag
```

Examples:

```text
nginx:latest
nginx:1.27
node:22-alpine
mongo:8
postgres:17
```

With a registry:

```text
ghcr.io/my-company/my-app:1.4.0
```

With AWS ECR:

```text
123456789012.dkr.ecr.ap-south-1.amazonaws.com/my-app:1.0.0
```

## Tag

A tag is a human-readable reference:

```bash
node:22
node:22-alpine
my-app:1.0.0
my-app:latest
```

### ⚠️ Do not blindly rely on `latest`

`latest` is just a tag. It is not inherently "the newest version forever" and it is mutable.

For controlled deployments, prefer explicit version tags:

```bash
my-app:1.2.3
```

For maximum immutability, production systems can also pin images by digest:

```text
my-app@sha256:<digest>
```

---

# 🛠️ Docker Command Basics

## Check Docker version

```bash
docker --version
docker version
```

## Docker information

```bash
docker info
```

## Get command help

```bash
docker help
docker run --help
docker build --help
docker compose --help
```

---

# 📥 Pull an Image

```bash
docker pull nginx
```

Specific version:

```bash
docker pull nginx:1.27
```

Redis:

```bash
docker pull redis:7
```

MongoDB:

```bash
docker pull mongo:8
```

PostgreSQL:

```bash
docker pull postgres:17
```

---

# 🏃 Running Containers

Basic:

```bash
docker run nginx
```

This usually:

1. Uses a local image if available.
2. Pulls it if necessary.
3. Creates a container.
4. Starts the container.
5. Attaches your terminal unless detached mode is used.

## Detached mode

```bash
docker run -d nginx
```

`-d` = detached mode.

Your terminal remains free.

## Give the container a name

```bash
docker run -d --name my-nginx nginx
```

## Give a specific version

```bash
docker run -d --name my-redis redis:7
```

---

# 🔁 Container Lifecycle

A useful mental model:

```text
Image
  ↓
docker create
  ↓
Created
  ↓
docker start
  ↓
Running
  │
  ├── docker stop → Stopped
  │                   │
  │                   └── docker start → Running
  │
  └── docker kill → Stopped
```

## Create without starting

```bash
docker create --name my-nginx nginx
```

## Start

```bash
docker start my-nginx
```

## Stop gracefully

```bash
docker stop my-nginx
```

## Force stop

```bash
docker kill my-nginx
```

## Restart

```bash
docker restart my-nginx
```

## Pause

```bash
docker pause my-nginx
```

## Unpause

```bash
docker unpause my-nginx
```

## Remove a stopped container

```bash
docker rm my-nginx
```

## Force remove a running container

```bash
docker rm -f my-nginx
```

### ⚠️ Important distinction

`docker run` creates a **new container**.

`docker start` starts an **existing stopped container**.

`docker rename` changes a **container name**.

`docker run` does not rename an existing container.

---

# 👀 Viewing Containers

## Running containers

```bash
docker ps
```

## All containers

```bash
docker ps -a
```

Useful form:

```bash
docker ps -a --no-trunc
```

## Custom formatting

```bash
docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}\t{{.Ports}}"
```

---

# 🖼️ Viewing Images

```bash
docker images
```

Modern equivalent:

```bash
docker image ls
```

Show all image layers:

```bash
docker history nginx
```

Inspect an image:

```bash
docker image inspect nginx
```

Remove an image:

```bash
docker rmi nginx
```

Force removal:

```bash
docker rmi -f nginx
```

---

# 🧹 Docker Cleanup

## Remove stopped containers

```bash
docker container prune
```

## Remove unused images

```bash
docker image prune
```

Remove all unused images, not only dangling images:

```bash
docker image prune -a
```

## Remove unused networks

```bash
docker network prune
```

## Remove unused volumes

```bash
docker volume prune
```

## General cleanup

```bash
docker system prune
```

More aggressive:

```bash
docker system prune -a
```

Include unused volumes:

```bash
docker system prune -a --volumes
```

### ⚠️ Warning

Prune commands can delete data you still need.

Always inspect first:

```bash
docker system df
```

---

# 🔌 Container Port vs Host Port

This is one of the most important Docker concepts.

Suppose an application listens inside the container on:

```text
6379
```

You want to access it from your computer using:

```text
localhost:6000
```

Use:

```bash
docker run -d -p 6000:6379 redis
```

Syntax:

```text
-p HOST_PORT:CONTAINER_PORT
```

So:

```text
localhost:6000
       │
       ↓
HOST PORT 6000
       │
       ↓
CONTAINER PORT 6379
       │
       ↓
Redis
```

You could instead use:

```bash
docker run -d -p 6379:6379 redis
```

Then:

```text
localhost:6379 → container:6379
```

## Multiple ports

```bash
docker run -d \
  -p 3000:3000 \
  -p 9229:9229 \
  my-node-app
```

## Bind to a specific host interface

```bash
docker run -p 127.0.0.1:3000:3000 my-app
```

This is useful when you want the published port reachable only from localhost.

## `EXPOSE` is not port publishing

Dockerfile:

```dockerfile
EXPOSE 3000
```

This documents the port the image expects the application to use.

It does **not** automatically publish the port to your host.

You still need:

```bash
docker run -p 3000:3000 my-app
```

---

# 🌱 Environment Variables

Containers can receive configuration through environment variables.

Example:

```bash
docker run -d \
  --name backend \
  -e NODE_ENV=production \
  -e PORT=3000 \
  my-backend
```

See environment variables:

```bash
docker inspect backend
```

Or:

```bash
docker exec backend env
```

## Using an env file

Create:

```text
.env
```

Example:

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://mongo:27017/app
```

Run:

```bash
docker run --env-file .env my-app
```

### ⚠️ Do not commit secrets

Do not put:

```env
DB_PASSWORD=real-password
JWT_SECRET=real-secret
AWS_SECRET_ACCESS_KEY=real-secret
```

into Git.

Prefer secret-management solutions or deployment-platform secret mechanisms.

---

# 🔍 Inspecting Containers

## Inspect container

```bash
docker inspect my-nginx
```

This returns detailed JSON including:

- network configuration
- mounts
- environment
- container ID
- image
- state
- ports
- restart policy

## Inspect image

```bash
docker image inspect nginx
```

## Inspect network

```bash
docker network inspect bridge
```

## Inspect volume

```bash
docker volume inspect my-volume
```

---

# 📜 Logs and Debugging

## View logs

```bash
docker logs my-nginx
```

## Follow logs

```bash
docker logs -f my-nginx
```

## Show timestamps

```bash
docker logs -t my-nginx
```

## Last 100 lines

```bash
docker logs --tail 100 my-nginx
```

## Logs from the last hour

```bash
docker logs --since 1h my-nginx
```

Common workflow:

```bash
docker ps -a
docker logs my-container
docker inspect my-container
```

---

# 🐚 Execute Commands Inside a Container

Use:

```bash
docker exec -it <container> /bin/bash
```

Example:

```bash
docker exec -it my-nginx /bin/bash
```

Some minimal images do not contain Bash.

Use:

```bash
docker exec -it my-nginx /bin/sh
```

### Useful commands

```bash
docker exec -it my-container sh
docker exec -it my-container bash
docker exec my-container ls
docker exec my-container env
docker exec my-container pwd
```

Run as root:

```bash
docker exec -it -u root my-container /bin/sh
```

### Important

`docker exec` runs a new process inside an already running container.

It does not create a new container.

---

# ✏️ Rename a Container

```bash
docker rename old-name new-name
```

Example:

```bash
docker rename web-old web-api
```

---

# 🔎 Container State and Processes

## Process list

```bash
docker top my-container
```

## Resource usage

```bash
docker stats
```

Single container:

```bash
docker stats my-container
```

## Show low-level events

```bash
docker events
```

---

# 🌐 Docker Networking

Containers need networking to communicate.

Common network drivers include:

- `bridge`
- `host`
- `none`
- `overlay` for Swarm/multi-host scenarios

List networks:

```bash
docker network ls
```

Inspect default bridge:

```bash
docker network inspect bridge
```

---

# 🌉 Bridge Network

The default local networking model is commonly based on bridge networking.

Create a custom network:

```bash
docker network create app-network
```

Run backend:

```bash
docker run -d \
  --name backend \
  --network app-network \
  my-backend
```

Run database:

```bash
docker run -d \
  --name mongo \
  --network app-network \
  mongo:8
```

Now the backend can generally reach MongoDB using the container/service name:

```text
mongodb://mongo:27017/app
```

### 🚨 Critical rule

Inside a container:

```text
localhost
```

means:

```text
THIS CONTAINER
```

It does not mean your host computer and it does not mean another container.

So this is usually wrong for container-to-container communication:

```text
mongodb://localhost:27017
```

Use the other container's DNS name on the shared network:

```text
mongodb://mongo:27017
```

---

# 🔌 Connect / Disconnect Containers

Connect an existing container:

```bash
docker network connect app-network my-container
```

Disconnect:

```bash
docker network disconnect app-network my-container
```

Remove network:

```bash
docker network rm app-network
```

---

# 🛜 Host Network

On supported Linux configurations:

```bash
docker run --network host nginx
```

With host networking, the container shares the host network namespace.

### ⚠️ Use carefully

It changes network isolation and behaves differently across operating systems and Docker Desktop environments.

---

# 🚫 No Network

```bash
docker run --network none alpine
```

Useful for highly isolated workloads.

---

# 💾 Docker Volumes

Containers are usually treated as disposable.

If you store database files only in the container's writable layer:

```text
Container
  └── /data/db
```

and remove the container:

```bash
docker rm -f mongo
```

the data in that container filesystem is not something you should rely on for persistence.

For persistent data, use volumes or appropriate external storage.

---

# 🧠 Why Volumes?

Imagine:

```text
MongoDB Container
       │
       └── /data/db
```

Container deleted:

```text
Container ❌
Database data ❌
```

With a named volume:

```text
MongoDB Container
       │
       └── /data/db
              │
              ↓
        Docker Volume
              │
              ↓
         Persistent Data
```

Container deleted:

```text
Container ❌
Volume ✅
Data ✅
```

---

# 🗂️ Volume Types

## 1. Named volume

```bash
docker volume create mongo-data
```

Run:

```bash
docker run -d \
  --name mongo \
  -v mongo-data:/data/db \
  mongo:8
```

Syntax:

```text
-v VOLUME_NAME:CONTAINER_PATH
```

## 2. Anonymous volume

```bash
docker run -d \
  -v /data/db \
  mongo:8
```

Docker creates an anonymous volume.

## 3. Bind mount

Maps a specific host path:

```bash
docker run -d \
  -v "$(pwd)/app:/app" \
  node:22
```

On PowerShell, you may commonly use:

```powershell
docker run -d -v "${PWD}/app:/app" node:22
```

The exact path syntax can vary by shell/platform.

### Named volume vs bind mount

| Feature | Named Volume | Bind Mount |
|---|---|---|
| Managed by Docker | ✅ | ❌ |
| Host path controlled directly | ❌ | ✅ |
| Good for databases | ✅ | Possible |
| Good for local source code | Sometimes | ✅ |
| Portable | Better | More host-dependent |

---

# 📂 Volume Commands

List volumes:

```bash
docker volume ls
```

Create:

```bash
docker volume create my-volume
```

Inspect:

```bash
docker volume inspect my-volume
```

Remove:

```bash
docker volume rm my-volume
```

Prune unused volumes:

```bash
docker volume prune
```

### Where are volumes stored?

The exact storage location depends on the Docker installation and platform.

Use:

```bash
docker volume inspect my-volume
```

Do not assume the same filesystem path on Windows, macOS and Linux.

---

# 🐳 Dockerfile

A Dockerfile is a text file containing instructions used to build an image.

Typical file:

```text
Dockerfile
```

Example:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Build:

```bash
docker build -t my-node-app:1.0.0 .
```

Run:

```bash
docker run -d \
  --name my-node-app \
  -p 3000:3000 \
  my-node-app:1.0.0
```

---

# 🧱 Dockerfile Instructions

## FROM

Defines the base image.

```dockerfile
FROM node:22-alpine
```

Multi-stage:

```dockerfile
FROM node:22-alpine AS builder
```

## WORKDIR

Sets the working directory.

```dockerfile
WORKDIR /app
```

Avoid depending heavily on:

```dockerfile
RUN cd /app
```

because each Dockerfile instruction is its own build step/context.

Prefer:

```dockerfile
WORKDIR /app
```

## COPY

Copies files from build context into the image.

```dockerfile
COPY package.json ./
```

```dockerfile
COPY . .
```

## ADD

Can copy files and has additional behavior.

```dockerfile
ADD . /app
```

For straightforward local file copying, `COPY` is generally preferred.

## RUN

Executes a command during image build.

```dockerfile
RUN npm ci
```

Another example:

```dockerfile
RUN apk add --no-cache curl
```

## ENV

Defines environment variables in the image.

```dockerfile
ENV NODE_ENV=production
```

Do not use `ENV` to bake sensitive secrets into an image.

## ARG

Defines a build-time argument.

```dockerfile
ARG NODE_VERSION=22
```

Use:

```bash
docker build \
  --build-arg NODE_VERSION=22 \
  -t my-app .
```

### ARG vs ENV

```text
ARG → primarily build-time
ENV → available in image/container runtime
```

## EXPOSE

Documents the application's listening port.

```dockerfile
EXPOSE 3000
```

It does not publish the host port.

## CMD

Provides the default command.

```dockerfile
CMD ["npm", "start"]
```

## ENTRYPOINT

Defines the main executable.

```dockerfile
ENTRYPOINT ["node"]
```

Can combine with CMD:

```dockerfile
ENTRYPOINT ["node"]
CMD ["server.js"]
```

Conceptually:

```text
node server.js
```

## USER

Runs the process as a non-root user.

Example:

```dockerfile
USER node
```

Using a non-root runtime user is a useful security practice where practical.

## HEALTHCHECK

Defines a health probe.

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://localhost:3000/health || exit 1
```

The command's exit status communicates health:

```text
0 → healthy
1 → unhealthy
```

## LABEL

Adds metadata.

```dockerfile
LABEL org.opencontainers.image.title="my-app"
```

## VOLUME

Can declare a mount point:

```dockerfile
VOLUME ["/data"]
```

In application images, runtime volume configuration is often clearer when declared by Compose or `docker run`.

## SHELL

Changes the shell used by shell-form instructions.

## STOPSIGNAL

Controls which signal Docker sends when stopping a container.

---

# 🧪 CMD vs ENTRYPOINT

This is a common interview question.

### CMD

Default command/arguments that can be replaced.

```dockerfile
CMD ["npm", "start"]
```

### ENTRYPOINT

Defines the main executable.

```dockerfile
ENTRYPOINT ["npm"]
CMD ["start"]
```

Run:

```text
npm start
```

A common pattern for executable-style images:

```dockerfile
ENTRYPOINT ["node"]
CMD ["server.js"]
```

---

# 🧪 RUN vs CMD vs ENTRYPOINT

| Instruction | When | Purpose |
|---|---|---|
| `RUN` | Build time | Modify image |
| `CMD` | Runtime default | Default command/args |
| `ENTRYPOINT` | Runtime | Main executable |

Example:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

CMD ["npm", "start"]
```

Build:

```bash
docker build -t myapp .
```

Run:

```bash
docker run myapp
```

---

# 🏗️ Building Docker Images

Basic:

```bash
docker build -t my-app .
```

With tag:

```bash
docker build -t my-app:1.0.0 .
```

With a different Dockerfile:

```bash
docker build -f Dockerfile.dev -t my-app:dev .
```

Disable build cache:

```bash
docker build --no-cache -t my-app .
```

Pull newer base images:

```bash
docker build --pull -t my-app .
```

Build with an argument:

```bash
docker build \
  --build-arg NODE_ENV=production \
  -t my-app .
```

Modern BuildKit-oriented workflows may also use:

```bash
docker buildx build .
```

Build for a specific platform:

```bash
docker buildx build \
  --platform linux/amd64 \
  -t my-app:latest .
```

Build and push:

```bash
docker buildx build \
  --platform linux/amd64 \
  -t REGISTRY/USER/my-app:1.0.0 \
  --push .
```

---

# 🧠 Build Context

When you run:

```bash
docker build -t my-app .
```

the `.` means:

```text
Current directory = build context
```

Docker can COPY files from that context.

This is why `.dockerignore` matters.

---

# 🚫 `.dockerignore`

Create:

```text
.dockerignore
```

Typical Node.js example:

```text
node_modules
npm-debug.log
.git
.gitignore
Dockerfile
Dockerfile.*
.env
.env.*
coverage
.next
dist
build
.vscode
.idea
README.md
```

Why?

Because you don't want to send unnecessary files into the build context or accidentally copy secrets into images.

---

# ⚡ Image Layers and Build Cache

Suppose:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

CMD ["npm", "start"]
```

If only source code changes:

```text
COPY package*.json
        ↓
RUN npm ci
        ↓
COPY source
```

Docker can often reuse the expensive dependency-install layer if the dependency files have not changed.

This is why this is usually better:

```dockerfile
COPY package*.json ./
RUN npm ci
COPY . .
```

than:

```dockerfile
COPY . .
RUN npm ci
```

---

# 🏭 Multi-Stage Builds

Multi-stage builds allow you to use different stages for building and runtime.

Example:

```dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build


FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

USER node

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

Concept:

```text
Builder Stage
 ├── source
 ├── dev dependencies
 ├── compiler
 └── build output
          │
          ↓
Runtime Stage
 ├── runtime dependencies
 ├── built application
 └── no unnecessary build tooling
```

Benefits:

- smaller images
- fewer runtime packages
- lower attack surface
- cleaner production images

Build:

```bash
docker build -t my-app:1.0.0 .
```

---

# 🧑‍💻 Docker in Software Development

A common development architecture:

```text
                 Browser
                    │
                    ↓
              React / Next.js
                    │
                    ↓
                 Backend
                    │
          ┌─────────┴─────────┐
          ↓                   ↓
       MongoDB              Redis
```

Docker can run each service independently.

Example:

```text
frontend container
backend container
mongo container
redis container
```

All can communicate over a Docker network.

---

# 🐳 Docker Compose

Docker Compose is used to define and run multi-container applications.

Instead of manually running:

```bash
docker network create my-network

docker run ...
docker run ...
docker run ...
```

you define your application in:

```text
compose.yaml
```

or:

```text
docker-compose.yml
```

The current Compose Specification is the recommended Compose format. A top-level `version:` field is not needed for modern Compose files.

---

# 🧩 Basic Compose Example

```yaml
services:
  backend:
    image: my-backend:latest
    ports:
      - "3000:3000"

  mongo:
    image: mongo:8
```

Run:

```bash
docker compose up -d
```

Stop/remove:

```bash
docker compose down
```

View:

```bash
docker compose ps
```

Logs:

```bash
docker compose logs
```

Follow logs:

```bash
docker compose logs -f
```

Logs for one service:

```bash
docker compose logs -f backend
```

Execute command:

```bash
docker compose exec backend sh
```

---

# 🏗️ Compose Build

Example:

```yaml
services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
```

Build:

```bash
docker compose build
```

Build and start:

```bash
docker compose up -d --build
```

Build one service:

```bash
docker compose build backend
```

---

# 🧰 Complete Compose Example

```yaml
services:

  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: my-app
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      MONGO_URI: mongodb://mongo:27017/myapp
      REDIS_URL: redis://redis:6379
    depends_on:
      - mongo
      - redis
    networks:
      - app-network

  mongo:
    image: mongo:8
    container_name: my-mongo
    volumes:
      - mongo-data:/data/db
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    container_name: my-redis
    networks:
      - app-network

networks:
  app-network:

volumes:
  mongo-data:
```

Notice:

```text
app
 ├── mongo
 └── redis
```

The app connects to:

```text
mongodb://mongo:27017
```

and:

```text
redis://redis:6379
```

Not:

```text
localhost
```

because `localhost` inside the app container means the app container itself.

---

# ❤️ Compose Depends On and Readiness

A common mistake is assuming:

```yaml
depends_on:
  - mongo
```

means MongoDB is ready to accept connections.

It primarily controls startup ordering, not application-level readiness by itself.

For real readiness handling, use health checks and appropriate dependency conditions where supported by your Compose version, or make your application retry connections.

Example:

```yaml
services:

  mongo:
    image: mongo:8
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build: .
    depends_on:
      mongo:
        condition: service_healthy
```

Your application should still be designed to tolerate transient database availability issues.

---

# 🌱 Compose Environment Variables

Example:

```yaml
services:
  app:
    image: my-app
    environment:
      NODE_ENV: production
      PORT: 3000
```

Or:

```yaml
services:
  app:
    image: my-app
    env_file:
      - .env
```

Example `.env`:

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://mongo:27017/myapp
```

### ⚠️ Secrets

For sensitive information, do not casually commit `.env` files containing production credentials.

Compose also supports secrets:

```yaml
services:
  app:
    image: my-app
    secrets:
      - db_password

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Mount location inside the container is commonly under:

```text
/run/secrets/
```

Use your platform's proper secret manager for production where appropriate.

---

# 🔄 Useful Docker Compose Commands

Start:

```bash
docker compose up
```

Start in background:

```bash
docker compose up -d
```

Build:

```bash
docker compose build
```

Build and start:

```bash
docker compose up -d --build
```

Stop containers:

```bash
docker compose stop
```

Start stopped services:

```bash
docker compose start
```

Restart:

```bash
docker compose restart
```

Stop and remove containers/network:

```bash
docker compose down
```

Also remove named volumes:

```bash
docker compose down -v
```

Follow logs:

```bash
docker compose logs -f
```

Service logs:

```bash
docker compose logs -f app
```

List services:

```bash
docker compose ps
```

View config after interpolation:

```bash
docker compose config
```

Pull images:

```bash
docker compose pull
```

Execute:

```bash
docker compose exec app sh
```

Run a one-off command:

```bash
docker compose run --rm app npm test
```

---

# 🧪 Node.js + MongoDB Project Demo

## Project structure

```text
my-project/
│
├── src/
│   └── server.js
│
├── package.json
├── package-lock.json
├── Dockerfile
├── .dockerignore
├── compose.yaml
└── .env
```

## Example Node server

```javascript
const express = require("express");

const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({
    message: "Docker application is running 🚀"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
```

## Compose

```yaml
services:

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      PORT: 3000
      MONGO_URI: mongodb://mongo:27017/myapp
    depends_on:
      - mongo
    networks:
      - app-network

  mongo:
    image: mongo:8
    volumes:
      - mongo-data:/data/db
    networks:
      - app-network

networks:
  app-network:

volumes:
  mongo-data:
```

Run:

```bash
docker compose up -d --build
```

Check:

```bash
docker compose ps
```

Logs:

```bash
docker compose logs -f app
```

Open:

```text
http://localhost:3000
```

---

# 🐘 PostgreSQL Example

Run:

```bash
docker run -d \
  --name my-postgres-db \
  -e POSTGRES_PASSWORD=mysecretpassword \
  -p 5432:5432 \
  postgres:17
```

Add a username:

```bash
docker run -d \
  --name my-postgres-db \
  -e POSTGRES_USER=appuser \
  -e POSTGRES_PASSWORD=mysecretpassword \
  -e POSTGRES_DB=myapp \
  -p 5432:5432 \
  postgres:17
```

With persistence:

```bash
docker volume create postgres-data
```

```bash
docker run -d \
  --name my-postgres-db \
  -e POSTGRES_USER=appuser \
  -e POSTGRES_PASSWORD=mysecretpassword \
  -e POSTGRES_DB=myapp \
  -p 5432:5432 \
  -v postgres-data:/var/lib/postgresql/data \
  postgres:17
```

Connect:

```text
Host: localhost
Port: 5432
Database: myapp
Username: appuser
Password: mysecretpassword
```

---

# 🍃 MongoDB Example

Run:

```bash
docker run -d \
  --name mongo \
  -p 27017:27017 \
  mongo:8
```

With persistence:

```bash
docker volume create mongo-data
```

```bash
docker run -d \
  --name mongo \
  -p 27017:27017 \
  -v mongo-data:/data/db \
  mongo:8
```

Application connection from host:

```text
mongodb://localhost:27017/myapp
```

Application connection from another container on the same Docker network:

```text
mongodb://mongo:27017/myapp
```

---

# 🟥 Redis Example

```bash
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis:7-alpine
```

From another container on the same network:

```text
redis://redis:6379
```

---

# 📦 Containerized Database Warning

For learning, local development and CI, running databases in Docker is extremely useful.

For production, choose storage and database architecture deliberately.

Do not assume:

```text
Container = Database durability
```

Persistence depends on:

- volumes
- backups
- replication
- storage architecture
- disaster recovery
- database configuration

---

# 🏪 Docker Registry

A registry is where Docker images are stored and distributed.

Workflow:

```text
Developer
   │
   ↓
docker build
   │
   ↓
Docker Image
   │
   ↓
docker tag
   │
   ↓
docker login
   │
   ↓
docker push
   │
   ↓
Registry
   │
   ↓
docker pull
   │
   ↓
Deployment
```

---

# 🔐 Docker Login

Docker Hub:

```bash
docker login
```

Private registry:

```bash
docker login registry.example.com
```

Log out:

```bash
docker logout
```

---

# 🏷️ Tag and Push an Image

Build:

```bash
docker build -t my-app:1.0.0 .
```

Tag for registry:

```bash
docker tag my-app:1.0.0 username/my-app:1.0.0
```

Login:

```bash
docker login
```

Push:

```bash
docker push username/my-app:1.0.0
```

Pull elsewhere:

```bash
docker pull username/my-app:1.0.0
```

Run:

```bash
docker run -d -p 3000:3000 username/my-app:1.0.0
```

---

# ☁️ Amazon ECR

Typical workflow:

```text
Local Docker
      ↓
docker build
      ↓
ECR repository
      ↓
ECS / EKS / EC2 / other runtime
```

Create an ECR repository using AWS CLI:

```bash
aws ecr create-repository \
  --repository-name my-app \
  --region ap-south-1
```

Authenticate Docker to ECR:

```bash
aws ecr get-login-password --region ap-south-1 | \
docker login \
  --username AWS \
  --password-stdin \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com
```

Tag:

```bash
docker tag my-app:1.0.0 \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/my-app:1.0.0
```

Push:

```bash
docker push \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/my-app:1.0.0
```

Pull:

```bash
docker pull \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/my-app:1.0.0
```

Replace:

```text
ACCOUNT_ID
REGION
REPOSITORY
TAG
```

with your actual values.

---

# 🚀 Deploying a Containerized Application

General production flow:

```text
Developer
   ↓
Git
   ↓
CI Pipeline
   ↓
Tests
   ↓
docker build
   ↓
Security checks
   ↓
Registry
   ↓
Deployment platform
   ↓
Container
```

Typical deployment platforms include:

- AWS ECS
- AWS EKS
- AWS EC2
- Azure Container Apps
- Azure Kubernetes Service
- Google Cloud Run
- Google Kubernetes Engine
- Kubernetes
- Docker Swarm
- managed container platforms

The registry is usually not the runtime itself.

```text
Registry = Stores image 📦

Runtime = Runs container 🚀
```

---

# ❤️ Health Checks

A health check asks:

```text
"Is this container/application actually healthy?"
```

Example:

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --spider -q http://localhost:3000/health || exit 1
```

Check status:

```bash
docker ps
```

Inspect health details:

```bash
docker inspect my-container
```

You may see:

```text
healthy
unhealthy
starting
```

A container can be:

```text
Running ✅
```

but:

```text
Application healthy ❌
```

That distinction matters.

---

# 🔄 Restart Policies

Run:

```bash
docker run -d \
  --restart unless-stopped \
  --name my-app \
  my-app:1.0.0
```

Common restart policies:

```text
no
always
on-failure
unless-stopped
```

Example:

```bash
docker run -d \
  --restart on-failure:5 \
  my-app
```

Restart policies should be chosen deliberately; they are not a replacement for proper application supervision and orchestration.

---

# 🧮 Resource Limits

Without limits, a containerized process can consume excessive host resources.

Example memory limit:

```bash
docker run -d \
  --memory=512m \
  my-app
```

CPU:

```bash
docker run -d \
  --cpus="1.0" \
  my-app
```

Both:

```bash
docker run -d \
  --memory=512m \
  --cpus="1.0" \
  my-app
```

Check resource usage:

```bash
docker stats
```

For Compose:

```yaml
services:
  app:
    image: my-app:1.0.0
```

Resource behavior varies by deployment mode and platform; do not copy production limits blindly.

---

# 🔐 Docker Security

Containers improve isolation and packaging, but Docker is not automatic security.

## 1. Don't run as root unnecessarily

Dockerfile:

```dockerfile
USER node
```

## 2. Use minimal base images

Example:

```dockerfile
FROM node:22-alpine
```

But don't select an image only because it is small. You still need compatibility, maintainability and security.

## 3. Pin important versions

Prefer:

```dockerfile
FROM node:22-alpine
```

over:

```dockerfile
FROM node:latest
```

For strict reproducibility, consider digest pinning.

## 4. Do not bake secrets into images

Bad:

```dockerfile
ENV DATABASE_PASSWORD=mysecret
```

Bad:

```dockerfile
COPY .env .
```

## 5. Use `.dockerignore`

Prevent accidental inclusion of:

```text
.env
.git
node_modules
private keys
local credentials
```

## 6. Scan images

Use your organization's approved scanner.

Docker tooling may provide vulnerability analysis capabilities depending on your installation and enabled features.

## 7. Keep base images updated

Rebuild images regularly.

## 8. Reduce attack surface

Remove unnecessary:

- packages
- shells
- compilers
- build tools
- credentials
- files

## 9. Use read-only filesystems where practical

Example:

```bash
docker run --read-only my-app
```

This can require writable tmpfs or explicit writable mounts depending on the application.

## 10. Drop unnecessary Linux capabilities

For security-sensitive deployments, review:

```bash
docker run --cap-drop=ALL my-app
```

Then add back only what is genuinely required.

---

# 🧪 Development Best Practices

## ✅ Keep images immutable

Do not manually modify a production container and expect it to become your deployment artifact.

Prefer:

```text
Change code
  ↓
Build new image
  ↓
Test
  ↓
Deploy new container
```

## ✅ Use versioned tags

```text
my-app:1.0.0
my-app:1.0.1
my-app:1.1.0
```

## ✅ Keep application configuration outside the image

Use environment variables and secret/configuration systems.

## ✅ Separate source code and runtime dependencies

Use multi-stage builds when appropriate.

## ✅ Use `.dockerignore`

Always.

## ✅ Add health endpoints

Example:

```text
GET /health
```

## ✅ Log to stdout/stderr

For containers, prefer application logging that can be collected by the container runtime/platform.

## ✅ Make the application graceful

Handle shutdown signals correctly so the container can stop cleanly.

---

# 🏭 Production Best Practices

### Image

```text
Small
Versioned
Scanned
Reproducible
Minimal
Non-root
```

### Deployment

```text
Immutable image
Health checks
Resource limits
Restart strategy
Logging
Monitoring
Secrets management
Backups
Rollback strategy
```

### Database

Do not assume containers replace:

```text
Backups
Replication
Monitoring
Disaster Recovery
```

### Registry

Use a controlled registry and access policy.

### Networking

Expose only necessary ports.

### Secrets

Never put secrets in:

```text
Git
Dockerfile
Image layers
Public image tags
```

### Observability

At minimum think about:

```text
Logs
Metrics
Health
Traces
Alerts
```

---

# 🧑‍🔧 Docker Troubleshooting

Use this general sequence:

```text
1. Is the container running?
2. Did the process start?
3. What do the logs say?
4. Is the port published?
5. Is the application listening on the expected interface/port?
6. Is the container on the expected network?
7. Are environment variables correct?
8. Are volumes mounted correctly?
9. Are permissions correct?
10. Is the application actually healthy?
```

---

# ❌ Problem: Container Immediately Exits

Check:

```bash
docker ps -a
```

Then:

```bash
docker logs <container>
```

Inspect:

```bash
docker inspect <container>
```

Common causes:

- command finished
- invalid command
- missing environment variable
- application crash
- wrong entrypoint
- missing file
- database unavailable
- permission issue

---

# ❌ Problem: Port Not Accessible

Check:

```bash
docker ps
```

Look at:

```text
PORTS
```

Example:

```text
0.0.0.0:3000->3000/tcp
```

Inspect:

```bash
docker port my-app
```

Verify application is listening inside container:

```bash
docker exec -it my-app sh
```

Then:

```bash
wget -qO- http://localhost:3000
```

or with curl if available:

```bash
curl http://localhost:3000
```

### Common mistake

Application listens on:

```text
127.0.0.1:3000
```

inside the container instead of:

```text
0.0.0.0:3000
```

For many server frameworks, you want the process to listen on all container interfaces:

```text
0.0.0.0
```

---

# ❌ Problem: Container Cannot Reach MongoDB

Wrong:

```text
mongodb://localhost:27017
```

when MongoDB is another container.

Correct on the same custom network:

```text
mongodb://mongo:27017
```

Check network:

```bash
docker network inspect app-network
```

Check DNS from the application container:

```bash
docker exec -it app sh
```

Then test connectivity with whatever network tools are available in the image.

---

# ❌ Problem: Image Build Is Too Slow

Check Dockerfile order.

Prefer:

```dockerfile
COPY package*.json ./
RUN npm ci
COPY . .
```

instead of:

```dockerfile
COPY . .
RUN npm ci
```

Also add `.dockerignore`.

For complex builds, use BuildKit/buildx caching.

---

# ❌ Problem: File Changes Are Not Visible

Check your bind mount:

```bash
docker inspect my-container
```

Look at:

```text
Mounts
```

With Compose:

```bash
docker compose config
```

Check path syntax.

Also remember that dependency directories such as `node_modules` may need special handling when bind mounting source code.

---

# ❌ Problem: Permission Denied

Inspect:

```bash
docker exec -it my-container id
```

Check:

```bash
docker exec -it my-container ls -la /app
```

Typical causes:

- wrong user
- host file ownership
- read-only mount
- incorrect directory permissions

---

# 🧾 Useful Debug Command Set

When something is broken:

```bash
docker ps -a
docker images
docker logs <container>
docker inspect <container>
docker stats
docker network ls
docker network inspect <network>
docker volume ls
docker volume inspect <volume>
```

For Compose:

```bash
docker compose ps
docker compose logs
docker compose config
docker compose exec <service> sh
```

---

# 🧪 Dockerfile Example: Production Node.js

```dockerfile
FROM node:22-alpine AS deps

WORKDIR /app

COPY package*.json ./

RUN npm ci


FROM node:22-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY . .

RUN npm run build


FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --spider -q http://localhost:3000/health || exit 1

CMD ["node", "dist/server.js"]
```

Build:

```bash
docker build -t my-app:1.0.0 .
```

Run:

```bash
docker run -d \
  --name my-app \
  -p 3000:3000 \
  my-app:1.0.0
```

---

# 🧠 Docker Networking Mental Model

Imagine:

```text
                 Docker Host
                      │
             ┌────────┴────────┐
             │ app-network     │
             │                 │
             │   app           │
             │    │            │
             │    ├──── mongo  │
             │    │            │
             │    └──── redis  │
             │                 │
             └─────────────────┘
```

Inside `app`:

```text
mongo:27017
redis:6379
```

From your host:

```text
localhost:<published-port>
```

These are different networking contexts.

---

# 🌐 DNS in Docker Networks

On a user-defined network, containers can discover other services by name.

Example:

```bash
docker network create app-network

docker run -d \
  --name mongo \
  --network app-network \
  mongo:8

docker run -it \
  --network app-network \
  alpine sh
```

Inside Alpine, the hostname:

```text
mongo
```

can resolve to the MongoDB container when using the appropriate Docker networking configuration.

This is a major reason Compose is convenient.

---

# 🧩 Compose + Services

Example:

```yaml
services:

  api:
    build: ./api
    ports:
      - "3000:3000"

  frontend:
    build: ./frontend
    ports:
      - "3001:3001"

  mongo:
    image: mongo:8
    volumes:
      - mongo-data:/data/db

  redis:
    image: redis:7-alpine

volumes:
  mongo-data:
```

Concept:

```text
Frontend
   │
   ↓
API
 ├── MongoDB
 └── Redis
```

---

# 🔐 Compose Secrets

A basic file-backed secret:

```yaml
services:
  app:
    image: my-app
    secrets:
      - db_password

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Inside the container, the secret is made available through the Compose secret mechanism, commonly under:

```text
/run/secrets/db_password
```

### Important

Secret support and behavior differ depending on the deployment target. Do not assume a Compose file used locally is identical to a Swarm/Kubernetes secret model.

---

# 🐝 Docker Swarm

Docker Swarm mode is Docker's built-in clustering and orchestration system.

Use it to manage a cluster of Docker Engines.

Concept:

```text
             Swarm
               │
       ┌───────┴────────┐
       ↓                ↓
   Manager 1         Worker 1
       │                │
       └───────┬────────┘
               ↓
           Worker 2
```

Swarm has:

- manager nodes
- worker nodes
- services
- tasks
- overlay networks
- service discovery
- scaling
- rolling updates

Docker's current documentation still includes Swarm mode. Docker also recommends Docker Compose for applications that do not need Swarm and points Kubernetes users toward Kubernetes tooling instead. citeturn136791search0turn136791search4

---

# 🚀 Initialize Swarm

```bash
docker swarm init
```

Check:

```bash
docker info
```

List nodes:

```bash
docker node ls
```

Get worker join command:

```bash
docker swarm join-token worker
```

Get manager join command:

```bash
docker swarm join-token manager
```

---

# 🧩 Swarm Service

Create service:

```bash
docker service create \
  --name web \
  --publish 8080:80 \
  nginx
```

List services:

```bash
docker service ls
```

Inspect:

```bash
docker service inspect web
```

See tasks:

```bash
docker service ps web
```

Scale:

```bash
docker service scale web=5
```

Update image:

```bash
docker service update \
  --image nginx:alpine \
  web
```

Remove:

```bash
docker service rm web
```

Leave Swarm:

```bash
docker swarm leave
```

On a manager, if appropriate for the cluster lifecycle:

```bash
docker swarm leave --force
```

### Swarm concepts

```text
Service
   ↓
Desired number of replicas
   ↓
Tasks
   ↓
Containers
```

If a node fails, Swarm can reschedule service tasks subject to the service's configuration and cluster availability.

---

# 🧠 Docker vs Docker Compose vs Swarm vs Kubernetes

| Tool | Main Purpose |
|---|---|
| Docker Engine | Run containers |
| Docker Compose | Define/run multi-container applications |
| Docker Swarm | Native Docker clustering/orchestration |
| Kubernetes | Large-scale container orchestration |

Typical learning path:

```text
Docker
  ↓
Dockerfile
  ↓
Networking
  ↓
Volumes
  ↓
Compose
  ↓
Registry
  ↓
CI/CD
  ↓
Cloud deployment
  ↓
Kubernetes
```

---

# 🛠️ Useful Advanced Commands

## Copy files

Container → host:

```bash
docker cp my-container:/app/log.txt ./log.txt
```

Host → container:

```bash
docker cp ./config.json my-container:/app/config.json
```

## Commit a container

Technically possible:

```bash
docker commit my-container my-snapshot:1.0
```

But for reproducible development and production, prefer rebuilding from a Dockerfile rather than treating `docker commit` as your normal image-building workflow.

## Export container filesystem

```bash
docker export my-container -o container.tar
```

## Import filesystem as an image

```bash
docker import container.tar imported-image:1.0
```

These commands are specialized. They are not substitutes for normal Dockerfile-based image builds.

---

# 📊 Docker System Disk Usage

```bash
docker system df
```

Verbose:

```bash
docker system df -v
```

Useful when disk usage is unexpectedly high.

---

# 🧪 Docker Events

Watch Docker activity:

```bash
docker events
```

Useful for:

- container start/stop
- network events
- image events
- volume events

---

# 📝 Docker Labels

Example:

```bash
docker run -d \
  --label app=my-api \
  --label environment=dev \
  my-api
```

Inspect:

```bash
docker inspect my-api
```

Labels are useful for automation, grouping and tooling.

---

# 🧰 Docker CLI Cheat Sheet

## Docker

```bash
docker --version
docker version
docker info
docker help
```

## Images

```bash
docker images
docker image ls
docker pull IMAGE
docker build -t NAME:TAG .
docker rmi IMAGE
docker image inspect IMAGE
docker history IMAGE
docker tag SOURCE TARGET
docker push IMAGE
docker pull IMAGE
```

## Containers

```bash
docker run IMAGE
docker run -d IMAGE
docker run --name NAME IMAGE
docker run -p HOST:CONTAINER IMAGE
docker run -e KEY=VALUE IMAGE
docker run --env-file .env IMAGE

docker create IMAGE
docker start CONTAINER
docker stop CONTAINER
docker restart CONTAINER
docker kill CONTAINER
docker pause CONTAINER
docker unpause CONTAINER

docker ps
docker ps -a

docker rm CONTAINER
docker rm -f CONTAINER
docker rename OLD NEW

docker inspect CONTAINER
docker top CONTAINER
docker stats
```

## Logs

```bash
docker logs CONTAINER
docker logs -f CONTAINER
docker logs --tail 100 CONTAINER
docker logs --since 1h CONTAINER
```

## Exec

```bash
docker exec -it CONTAINER sh
docker exec -it CONTAINER bash
docker exec CONTAINER env
docker exec CONTAINER ls
```

## Copy

```bash
docker cp CONTAINER:/path ./local
docker cp ./local CONTAINER:/path
```

## Networks

```bash
docker network ls
docker network create NETWORK
docker network inspect NETWORK
docker network connect NETWORK CONTAINER
docker network disconnect NETWORK CONTAINER
docker network rm NETWORK
docker network prune
```

## Volumes

```bash
docker volume ls
docker volume create VOLUME
docker volume inspect VOLUME
docker volume rm VOLUME
docker volume prune
```

## Cleanup

```bash
docker container prune
docker image prune
docker image prune -a
docker network prune
docker volume prune
docker system df
docker system prune
docker system prune -a
docker system prune -a --volumes
```

## Registry

```bash
docker login
docker logout
docker tag SOURCE TARGET
docker push IMAGE
docker pull IMAGE
```

---

# 🧩 Docker Compose Cheat Sheet

```bash
docker compose up
docker compose up -d
docker compose up -d --build

docker compose down
docker compose down -v

docker compose ps
docker compose logs
docker compose logs -f
docker compose logs -f SERVICE

docker compose build
docker compose build SERVICE

docker compose pull

docker compose start
docker compose stop
docker compose restart

docker compose exec SERVICE sh
docker compose run --rm SERVICE COMMAND

docker compose config
```

---

# 🧠 Essential Concepts to Memorize

These are the concepts you should be able to explain without looking them up.

### 1. Image

```text
Read-only template
```

### 2. Container

```text
Running instance of an image
```

### 3. Registry

```text
Image storage/distribution
```

### 4. Dockerfile

```text
Instructions for building an image
```

### 5. Volume

```text
Persistent data outside a container's writable layer
```

### 6. Network

```text
Communication path between containers/host/external systems
```

### 7. Compose

```text
Definition and lifecycle management for multi-container applications
```

### 8. Port mapping

```text
HOST:CONTAINER
```

Example:

```bash
-p 3000:3000
```

### 9. Environment variable

```text
Runtime configuration
```

### 10. Healthcheck

```text
Application/container health signal
```

---

# 🧠 Important Mental Models

## Model 1: Image → Container

```text
Dockerfile
   ↓
docker build
   ↓
Image
   ↓
docker run
   ↓
Container
```

## Model 2: Registry

```text
Image
  ↓
docker push
  ↓
Registry
  ↓
docker pull
  ↓
Another machine
```

## Model 3: Persistence

```text
Container filesystem
       ↓
Disposable

Docker Volume
       ↓
Persistent storage location
```

## Model 4: Application stack

```text
Frontend
   ↓
Backend
   ├── MongoDB
   ├── Redis
   └── PostgreSQL
```

Docker Compose can define this stack.

---

# 🎯 Common Mistakes Beginners Make

## ❌ Mistake 1

Using:

```text
localhost
```

for another container.

### ✅ Use

```text
service/container name
```

on the same Docker network.

---

## ❌ Mistake 2

Thinking `EXPOSE` publishes a port.

### ✅ Actually publish

```bash
-p 3000:3000
```

---

## ❌ Mistake 3

Thinking a stopped container is deleted.

A stopped container still exists until removed.

```bash
docker ps -a
```

---

## ❌ Mistake 4

Using `docker run` when they only need to start an existing container.

### Existing container

```bash
docker start my-container
```

### New container

```bash
docker run my-image
```

---

## ❌ Mistake 5

Expecting container data to survive container deletion without persistent storage.

Use:

```text
Volume
```

or another appropriate external storage system.

---

## ❌ Mistake 6

Putting secrets in:

```dockerfile
ENV
```

or copying `.env` into images.

Don't.

---

## ❌ Mistake 7

Copying the whole project before dependency installation.

This can reduce build-cache effectiveness.

Prefer:

```dockerfile
COPY package*.json ./
RUN npm ci
COPY . .
```

---

## ❌ Mistake 8

Treating `latest` as a guaranteed immutable version.

Tags can move.

Prefer explicit versions or digests for controlled deployments.

---

## ❌ Mistake 9

Assuming `depends_on` means "database is ready."

Startup order is not the same as application readiness.

Use health checks and resilient connection logic.

---

# 💼 Docker Interview Questions

## Beginner

### Q1. What is Docker?

Docker is a platform for packaging and running applications as containers.

### Q2. What is a container?

An isolated runtime instance created from a Docker image.

### Q3. What is an image?

A read-only template used to create containers.

### Q4. What is Docker Hub?

A public container image registry.

### Q5. What is Dockerfile?

A text file containing image build instructions.

### Q6. What is Docker Compose?

A tool for defining and running multi-container applications.

---

## Intermediate

### Q7. What is the difference between image and container?

```text
Image = blueprint
Container = runtime instance
```

### Q8. Difference between `docker start` and `docker run`?

```text
docker start → existing container
docker run   → creates and starts a new container
```

### Q9. Difference between `docker stop` and `docker kill`?

```text
stop → graceful shutdown attempt
kill → immediate termination signal
```

### Q10. Difference between `CMD` and `ENTRYPOINT`?

`ENTRYPOINT` establishes the main executable; `CMD` provides default command/arguments that can be replaced/augmented depending on invocation.

### Q11. Difference between `COPY` and `ADD`?

`COPY` is the straightforward file-copy instruction. `ADD` has additional behavior and is usually unnecessary for simple local copying.

### Q12. What is port mapping?

Mapping a host port to a container port:

```bash
-p 8080:80
```

### Q13. What is a Docker volume?

Persistent storage managed outside a container's writable layer.

### Q14. What is a Docker network?

A logical networking mechanism allowing containers and other endpoints to communicate.

### Q15. Why use custom networks?

They provide clearer service connectivity and container name-based discovery for application stacks.

---

# 🚀 Advanced Interview Questions

### Q16. How does Docker achieve smaller images?

Through:

- reusable base images
- image layers
- caching
- multi-stage builds
- minimal runtime dependencies

### Q17. Why use multi-stage builds?

To separate build tooling from the final runtime image.

### Q18. Why use `.dockerignore`?

To reduce build context and avoid copying unnecessary or sensitive files.

### Q19. What happens when a container stops?

Its process exits. The container object still exists until removed.

### Q20. Does deleting a container delete a named volume?

Normally, removing a container does not automatically remove a separate named volume attached to it.

### Q21. Why can containers communicate using names?

Docker's networking system provides service/container DNS behavior on appropriate user-defined networks.

### Q22. What is a registry?

A service for storing and distributing OCI/container images.

### Q23. What is the difference between a registry and Docker Hub?

Docker Hub is one registry service. "Registry" is the general concept.

### Q24. What is a digest?

An immutable content-addressed identifier for an image manifest/reference, such as:

```text
sha256:...
```

### Q25. Why use image digests?

They help pin deployments to an exact image content rather than a mutable tag.

---

# 🧭 Developer Learning Roadmap

## Level 1 🟢

Learn:

```text
Docker installation
docker pull
docker run
docker ps
docker stop
docker start
docker rm
docker images
docker logs
docker exec
docker inspect
```

Practice:

```bash
docker run -d --name nginx-test -p 8080:80 nginx
```

Then visit:

```text
http://localhost:8080
```

---

## Level 2 🟡

Learn:

```text
Ports
Environment variables
Networks
Volumes
Container lifecycle
Image tags
```

Practice:

```text
Node.js
+
MongoDB
```

and:

```text
Node.js
+
PostgreSQL
```

---

## Level 3 🟠

Learn:

```text
Dockerfile
COPY
RUN
CMD
ENTRYPOINT
ENV
ARG
EXPOSE
USER
HEALTHCHECK
.dockerignore
```

Build your own image.

---

## Level 4 🔵

Learn:

```text
Docker Compose
Multi-container architecture
Service discovery
Health checks
Named volumes
Environment files
Secrets
```

Build:

```text
Frontend
+
Backend
+
MongoDB
+
Redis
```

---

## Level 5 🟣

Learn:

```text
Registries
Private registries
Docker Hub
Amazon ECR
Image versioning
Digests
CI/CD
Multi-stage builds
BuildKit/buildx
```

Build a pipeline:

```text
Git push
   ↓
CI
   ↓
Test
   ↓
Docker build
   ↓
Scan
   ↓
Docker push
   ↓
Deploy
```

---

## Level 6 🔴

Learn:

```text
Cloud deployment
ECS
Kubernetes
K8s networking
Ingress
Secrets
ConfigMaps
Observability
Container security
Scaling
Rollback
Disaster recovery
```

---

# 🏆 Practical Docker Project

Build this:

```text
                    Internet
                       │
                       ↓
                 Reverse Proxy
                       │
                       ↓
                  Frontend
                       │
                       ↓
                    Backend
                  /        \
                 /          \
                ↓            ↓
             MongoDB       Redis
                │
                ↓
          Persistent Volume
```

Recommended implementation:

```text
frontend/
backend/
compose.yaml
Dockerfile
.dockerignore
.env.example
```

Requirements:

- frontend container
- backend container
- MongoDB container
- Redis container
- custom Docker network
- named Mongo volume
- health endpoints
- environment variables
- production Dockerfile
- multi-stage build
- non-root runtime
- versioned image
- registry push
- deployment

---

# ✅ Project Checklist

- [ ] Install Docker
- [ ] Run `hello-world`
- [ ] Pull `nginx`
- [ ] Run a detached container
- [ ] Publish a port
- [ ] Read logs
- [ ] Enter a container using `exec`
- [ ] Inspect a container
- [ ] Create a custom network
- [ ] Connect two containers
- [ ] Create a named volume
- [ ] Run MongoDB with persistence
- [ ] Write a Dockerfile
- [ ] Build a custom image
- [ ] Tag the image
- [ ] Push the image to Docker Hub
- [ ] Create a private registry repository
- [ ] Push to ECR
- [ ] Write a Compose file
- [ ] Run a multi-container application
- [ ] Add health checks
- [ ] Add restart policy
- [ ] Add resource constraints
- [ ] Use a non-root user
- [ ] Add `.dockerignore`
- [ ] Build a multi-stage image
- [ ] Run an image security scan
- [ ] Deploy the image to a cloud/container platform
- [ ] Learn Kubernetes after Docker fundamentals are solid

---

# 🧠 Final Docker Mental Map

```text
                         DOCKER
                            │
       ┌────────────────────┼─────────────────────┐
       │                    │                     │
      IMAGE              CONTAINER              REGISTRY
       │                    │                     │
       │                    │                     │
 Dockerfile             Runtime              Push / Pull
       │                    │                     │
       ↓                    ↓                     ↓
 docker build          docker run            docker push
       │                    │                     │
       ↓                    ↓                     ↓
     IMAGE              APPLICATION             ECR
                            │                  Docker Hub
                            │                  GHCR
                            │                  ACR
                            │
             ┌──────────────┼──────────────┐
             ↓              ↓              ↓
          NETWORK         VOLUME         CONFIG
             │              │              │
        Container       Persistent       ENV/Secrets
        discovery         data
             │
             ↓
          COMPOSE
             │
             ↓
       Multi-container
         application
             │
             ↓
          CI / CD
             │
             ↓
         Production
```

---

# 🎯 The 10 Docker Rules Worth Memorizing

```text
1. Image = blueprint.
2. Container = running instance of an image.
3. docker run creates a new container.
4. docker start starts an existing container.
5. -p HOST:CONTAINER publishes a container port.
6. localhost inside a container means that container.
7. Use Docker networks for container-to-container communication.
8. Use volumes for data that must persist beyond a container lifecycle.
9. Build reproducible images with Dockerfiles and version them.
10. Treat containers as disposable and images as deployable artifacts.
```

---

# 📌 Official References

- Docker documentation: https://docs.docker.com/
- Docker CLI reference: https://docs.docker.com/reference/cli/docker/
- Dockerfile reference: https://docs.docker.com/reference/dockerfile/
- Compose file reference: https://docs.docker.com/reference/compose-file/
- Docker networking: https://docs.docker.com/engine/network/
- Docker volumes: https://docs.docker.com/engine/storage/volumes/
- Docker Swarm: https://docs.docker.com/engine/swarm/

> Docker's current Compose documentation recommends the **Compose Specification** as the current format; the old Compose 2.x/3.x file-format distinction has been merged into that specification. citeturn136791search1
>
> Docker's Dockerfile reference documents instructions such as `FROM`, `RUN`, `COPY`, `CMD`, `ENTRYPOINT`, `ENV`, `ARG`, `EXPOSE`, `USER` and `HEALTHCHECK`. citeturn136791search5turn136791search10
>
> Compose supports service health checks, secrets, build configuration and other application-level configuration. citeturn136791search3turn136791search6turn136791search7

---

# 🚀 Final Goal

By the time you finish this README, you should be able to explain and practically use:

```text
Docker
├── Containers
├── Images
├── Tags
├── Digests
├── Dockerfile
├── Build cache
├── Multi-stage builds
├── Ports
├── Environment variables
├── Networks
├── Volumes
├── Health checks
├── Resource limits
├── Compose
├── Registries
├── Docker Hub
├── Amazon ECR
├── CI/CD
├── Security
├── Deployment
└── Swarm / Kubernetes concepts
```

The most important step now is not memorizing every command.

**Build projects. Break containers. Read logs. Rebuild images. Delete containers. Restore volumes. Debug networking. Push images to a registry. Deploy them.**

That is how Docker becomes a real developer skill instead of just a list of commands. 🐳🔥