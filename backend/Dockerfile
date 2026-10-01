# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore against the project file first so the dependency layer is cached and only re-runs when
# the package references actually change, not on every source edit.
COPY ApparelDotz.Api.csproj ./
RUN dotnet restore

COPY . .
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .

# The base image is Debian based and ships neither wget nor curl, so the HEALTHCHECK below would
# always fail without this. Alpine-based nginx images already have busybox wget and need no such step.
RUN apt-get update \
    && apt-get install --no-install-recommends -y curl \
    && rm -rf /var/lib/apt/lists/*

# The container listens on 8080; ASPNETCORE_URLS is pinned in docker-compose as well so the value
# is explicit rather than inherited from the base image default.
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=5 \
    CMD curl --fail --silent http://localhost:8080/health || exit 1

ENTRYPOINT ["dotnet", "ApparelDotz.Api.dll"]
