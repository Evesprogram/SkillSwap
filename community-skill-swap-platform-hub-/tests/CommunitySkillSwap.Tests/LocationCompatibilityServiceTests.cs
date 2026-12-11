using SkillSwap.Api.Services;
using Xunit;

namespace CommunitySkillSwap.Tests;

public class LocationCompatibilityServiceTests
{
    [Theory]
    [InlineData("Cape Town", "Western Cape", "Cape Town", "Western Cape", 100)]
    [InlineData("Cape Town", "Western Cape", "Stellenbosch", "Western Cape", 75)]
    [InlineData("Cape Town", "Western Cape", "Durban", "KwaZulu-Natal", 50)]
    public void Scores_as_specified(string c1, string p1, string c2, string p2, int expected)
    {
        Assert.Equal(expected, LocationCompatibilityService.Calculate(c1, p1, c2, p2));
    }
}
