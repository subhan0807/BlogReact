pipeline {
    agent any
    options {
        timestamps()
        disableConcurrentBuilds()
    }
    tools {
        nodejs 'NodeJS'
    }
    environment {
        NEXUS_REGISTRY = 'localhost:8082'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build and Test') {
            steps {
                sh '''
                    set -e
                    cd backend
                    npm ci
                    npm test -- --runInBand
                    cd ../frontend
                    npm ci
                    npm run build
                '''
            }
        }
        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    script {
                        def scannerHome = tool 'SonarScanner'
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }
        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }
        stage('Docker Build') {
            steps {
                sh '''
                    set -e
                    docker build -t blog-backend:${BUILD_NUMBER} ./backend
                    docker build -t blog-frontend:${BUILD_NUMBER} ./frontend
                    docker images
                '''
            }
        }
        stage('Trivy Security Scan') {
            steps {
                sh '''
                    set -e
                    trivy image --exit-code 1 --severity HIGH,CRITICAL blog-backend:${BUILD_NUMBER}
                    trivy image --exit-code 1 --severity HIGH,CRITICAL blog-frontend:${BUILD_NUMBER}
                '''
            }
        }
        stage('Push Images to Nexus') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'nexus-docker-creds',
                    usernameVariable: 'NEXUS_USER',
                    passwordVariable: 'NEXUS_PASSWORD'
                )]) {
                    sh '''
                        set -e
                        set +x
                        echo "$NEXUS_PASSWORD" | docker login "$NEXUS_REGISTRY" --username "$NEXUS_USER" --password-stdin
                        trap 'docker logout "$NEXUS_REGISTRY" >/dev/null 2>&1 || true' EXIT
                        docker tag blog-backend:${BUILD_NUMBER} "$NEXUS_REGISTRY/blog-backend:${BUILD_NUMBER}"
                        docker tag blog-frontend:${BUILD_NUMBER} "$NEXUS_REGISTRY/blog-frontend:${BUILD_NUMBER}"
                        docker push "$NEXUS_REGISTRY/blog-backend:${BUILD_NUMBER}"
                        docker push "$NEXUS_REGISTRY/blog-frontend:${BUILD_NUMBER}"
                    '''
                }
            }
        }
    }
}
