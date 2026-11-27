using CityCommunicationCenter.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CityCommunicationCenter.Infrastructure.Persistence.Migrations;

[DbContext(typeof(CityCommunicationCenterDbContext))]
[Migration("20261127131000_AddEDevletCitizenRequestNumber")]
public partial class AddEDevletCitizenRequestNumber : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "citizenrequestnumber",
            table: "edevletbasvurular",
            type: "integer",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "citizenrequestnumberyear",
            table: "edevletbasvurular",
            type: "integer",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "citizenrequestnumber",
            table: "edevletbasvurular");

        migrationBuilder.DropColumn(
            name: "citizenrequestnumberyear",
            table: "edevletbasvurular");
    }
}
