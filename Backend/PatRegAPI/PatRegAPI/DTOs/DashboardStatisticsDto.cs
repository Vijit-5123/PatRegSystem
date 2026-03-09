namespace PatRegAPI.DTOs
{
    public class DashboardStatisticsDto
    {
        public int TotalPatients { get; set; }
        public int ActivePatients { get; set; }
        public int RecentPatients { get; set; }
        public GenderDistributionDto GenderDistribution { get; set; } = new();
        public AgeGroupsDto AgeGroups { get; set; } = new();
        public CKDStageDistributionDto CKDStageDistribution { get; set; } = new();
    }

    public class GenderDistributionDto
    {
        public int Male { get; set; }
        public int Female { get; set; }
        public int Other { get; set; }
    }

    public class AgeGroupsDto
    {
        public int Age0To18 { get; set; }
        public int Age19To35 { get; set; }
        public int Age36To60 { get; set; }
        public int Age60Plus { get; set; }
    }

    public class CKDStageDistributionDto
    {
        public int Stage1 { get; set; }
        public int Stage2 { get; set; }
        public int Stage3 { get; set; }
        public int Stage4 { get; set; }
        public int Stage5 { get; set; }
    }
}
