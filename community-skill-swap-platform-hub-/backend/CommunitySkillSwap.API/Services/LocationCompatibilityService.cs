namespace SkillSwap.Api.Services;

public static class LocationCompatibilityService
{
    public static int Calculate(string? cityA, string? provinceA, string? cityB, string? provinceB)
    {
        var pA = Normalize(provinceA);
        var pB = Normalize(provinceB);
        var cA = Normalize(cityA);
        var cB = Normalize(cityB);

        if (!string.IsNullOrEmpty(pA) && pA == pB && !string.IsNullOrEmpty(cA) && cA == cB)
            return 100;

        if (!string.IsNullOrEmpty(pA) && pA == pB)
            return 75;

        return 50;
    }

    private static string Normalize(string? value) =>
        (value ?? string.Empty).Trim().ToLowerInvariant();
}
