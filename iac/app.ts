import { App, CfnOutput, CfnParameter, Duration, Stack } from "aws-cdk-lib"
import { Certificate, CertificateValidation } from "aws-cdk-lib/aws-certificatemanager"
import { Distribution, ViewerProtocolPolicy } from "aws-cdk-lib/aws-cloudfront"
import { S3BucketOrigin } from "aws-cdk-lib/aws-cloudfront-origins"
import { ARecord, AaaaRecord, HostedZone, RecordTarget } from "aws-cdk-lib/aws-route53"
import { CloudFrontTarget } from "aws-cdk-lib/aws-route53-targets"
import { BlockPublicAccess, Bucket } from "aws-cdk-lib/aws-s3"

const stage = process.env.SHORTLINKS_STAGE ?? "dev"
if (stage !== "dev" && stage !== "prod") {
  throw new Error("SHORTLINKS_STAGE deve ser dev ou prod")
}

const stack = new Stack(
  new App(),
  stage === "prod" ? "ShortlinksPanelProd" : "ShortlinksPanelDev",
  {
    env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: "us-east-1" },
  },
)
const zoneName = stage === "prod" ? "devmaua.com" : "dev.devmaua.com"
const panelHost = `shortlinks.${zoneName}`
const zoneId = new CfnParameter(stack, "HostedZoneId", {
  allowedPattern: "Z[A-Z0-9]+",
})
const zone = HostedZone.fromHostedZoneAttributes(stack, "DevZone", {
  hostedZoneId: zoneId.valueAsString,
  zoneName,
})
const certificate = new Certificate(stack, "PanelCertificate", {
  domainName: panelHost,
  validation: CertificateValidation.fromDns(zone),
})
const bucket = new Bucket(stack, "PanelAssets", {
  blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
  enforceSSL: true,
  versioned: true,
})
const distribution = new Distribution(stack, "PanelDistribution", {
  certificate,
  domainNames: [panelHost],
  defaultRootObject: "index.html",
  defaultBehavior: {
    origin: S3BucketOrigin.withOriginAccessControl(bucket),
    viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
  },
  errorResponses: [
    {
      httpStatus: 403,
      responseHttpStatus: 200,
      responsePagePath: "/index.html",
      ttl: Duration.seconds(0),
    },
  ],
})
const target = RecordTarget.fromAlias(new CloudFrontTarget(distribution))
new ARecord(stack, "PanelDns", { zone, recordName: panelHost, target })
new AaaaRecord(stack, "PanelIpv6Dns", { zone, recordName: panelHost, target })
new CfnOutput(stack, "BucketName", { value: bucket.bucketName })
new CfnOutput(stack, "DistributionId", { value: distribution.distributionId })
