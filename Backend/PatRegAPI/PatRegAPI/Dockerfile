# -------- BUILD STAGE --------

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# copy csproj and restore dependencies

COPY PatRegAPI.csproj ./
RUN dotnet restore

# copy remaining files

COPY . ./

# publish app

RUN dotnet publish -c Release -o /app/publish

# -------- RUNTIME STAGE --------

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app

COPY --from=build /app/publish .

# Render expects app to listen on PORT env variable

ENV ASPNETCORE_URLS=http://+:10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "PatRegAPI.dll"]
