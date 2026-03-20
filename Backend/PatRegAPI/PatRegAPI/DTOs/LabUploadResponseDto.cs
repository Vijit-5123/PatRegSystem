namespace PatRegAPI.DTOs;

public class LabUploadResponseDto
{
    public LabValuesDto LabValues { get; set; } = new();
}

public class LabValuesDto
{
    public decimal? Creatinine { get; set; }
    public decimal? Egfr { get; set; }
    public decimal? Bun { get; set; }
    public decimal? Potassium { get; set; }
    public decimal? Hemoglobin { get; set; }
    public decimal? Albumin { get; set; }
}
