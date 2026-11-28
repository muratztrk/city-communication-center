using CityCommunicationCenter.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CityCommunicationCenter.Infrastructure.Persistence.Migrations;

[DbContext(typeof(CityCommunicationCenterDbContext))]
[Migration("20261128120000_AddBilgilendirmeCitizenRequestLink")]
public partial class AddBilgilendirmeCitizenRequestLink : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "citizenrequestnumber",
            table: "bilgilendirmeistekleri",
            type: "integer",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "citizenrequestnumberyear",
            table: "bilgilendirmeistekleri",
            type: "integer",
            nullable: true);

        migrationBuilder.AddColumn<Guid>(
            name: "jobid",
            table: "bilgilendirmeistekleri",
            type: "uuid",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "citizenrequestnumber", table: "bilgilendirmeistekleri");
        migrationBuilder.DropColumn(name: "citizenrequestnumberyear", table: "bilgilendirmeistekleri");
        migrationBuilder.DropColumn(name: "jobid", table: "bilgilendirmeistekleri");
    }
}
