FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/CommunitySkillSwap.API/CommunitySkillSwap.csproj backend/CommunitySkillSwap.API/
RUN dotnet restore backend/CommunitySkillSwap.API/CommunitySkillSwap.csproj

COPY backend/CommunitySkillSwap.API/ backend/CommunitySkillSwap.API/
WORKDIR /src/backend/CommunitySkillSwap.API
RUN dotnet publish CommunitySkillSwap.csproj --configuration Release --output /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 10000
ENTRYPOINT ["dotnet", "CommunitySkillSwap.dll"]
